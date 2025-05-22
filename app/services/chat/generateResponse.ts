import { z } from "zod";
import mistral from "~/mistral.server";
import Candidate from "~/db/models/Candidate";
import { getUserData, requireRecruiter } from "../auth.server";
import Recruiter from "~/db/models/Recruiter";

const responseSchema = z.object({
  response: z.string(),
});

export type Response = z.infer<typeof responseSchema>;

export async function generateResponse({
  message,
  request,
}: {
  message?: string;
  request: Request;
}) {
  if (!message) {
    throw new Error("Message is required");
  }

  await requireRecruiter(request);

  // Get embedding for the message
  const embedding = await getEmbedding(message);

  // Find similar candidates using the embedding
  const similarCandidates = await findSimilarCandidates(embedding);

  const userData = await getUserData(request);
  if (!userData) {
    throw new Error("User data not found");
  }

  const user = await Recruiter.findOne({
    userId: userData._id,
  });

  const systemPrompt = `
    You are a helpful assistant that helps recruiters find the best candidates for their internship and job openings.
    
    The recruiter is searching for candidates and I've found ${similarCandidates.length} potential matches.
    The user is a ${userData.role} and their name is ${userData.firstName} ${userData.lastName}. Their company is ${user?.companyName} and they are located in ${user?.address}.
    Please respond in a friendly and helpful manner to their query, mentioning that we have found some potential candidates that match their query. Respond in a way that is helpful and informative and personalized to the user.
  `;

  const messages: (
    | { role: "system"; content: string }
    | { role: "user"; content: string }
  )[] = [{ role: "system", content: systemPrompt }];

  // Get response from Mistral
  // Wait 1 seconds before sending request
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const response = await mistral.chat.parse({
    model: "mistral-small-latest",
    messages: messages,
    responseFormat: responseSchema,
  });

  const responseText = response.choices?.[0]?.message?.parsed;
  if (!responseText) {
    throw new Error("No response from Mistral");
  }

  // Return both the Mistral response and the similar candidates
  return {
    message: responseText,
    similarCandidates: similarCandidates,
  };
}

async function getEmbedding(query: string) {
  try {
    const response = await mistral.embeddings.create({
      model: "mistral-embed",
      inputs: query,
    });

    if (!response.data?.[0].embedding) {
      throw new Error("Could not embed the query");
    }

    return response.data?.[0].embedding;
  } catch (error) {
    console.error("Error getting embedding:", error);
    throw new Error("Failed to get embedding");
  }
}

async function findSimilarCandidates(embedding: number[]) {
  try {
    const candidates = await Candidate.aggregate([
      {
        $vectorSearch: {
          queryVector: embedding,
          path: "embeddings",
          numCandidates: 50,
          limit: 3,
          index: "embeddingsIndex",
        },
      },
      {
        $match: {
          visible: true,
          blocked: false,
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: "$user",
      },
      {
        $lookup: {
          from: "educations",
          localField: "educationId",
          foreignField: "_id",
          as: "education",
        },
      },
      {
        $unwind: "$education",
      },
      {
        $project: {
          _id: 1,
          firstName: "$user.firstName",
          lastName: "$user.lastName",
          education: "$education.title",
          avatar: "$user.avatar",
        },
      },
    ]);

    return candidates;
  } catch (error) {
    console.error("Error finding similar candidates:", error);
    throw new Error("Failed to find similar candidates");
  }
}
