import { z } from "zod";
import mistral from "~/mistral.server";
import Candidate from "~/db/models/Candidate";

const responseSchema = z.object({
  response: z.string(),
});

export type Response = z.infer<typeof responseSchema>;

export async function generateResponse({ message }: { message?: string }) {
  if (!message) {
    throw new Error("Message is required");
  }

  // Get embedding for the message
  const embedding = await getEmbedding(message);

  // Find similar candidates using the embedding
  const similarCandidates = await findSimilarCandidates(embedding);

  const systemPrompt = `
    You are a helpful assistant that helps recruiters find the best candidates for their internship and job openings.
    
    The recruiter is searching for candidates and I've found ${similarCandidates.length} potential matches.
    Please respond in a friendly and helpful manner to their query, mentioning that we have found some potential candidates that match their query.
  `;

  const messages: (
    | { role: "system"; content: string }
    | { role: "user"; content: string }
  )[] = [{ role: "system", content: systemPrompt }];

  // Get response from Mistral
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
  const url = "https://api.mistral.ai/v1/embeddings";

  let response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
    },
    body: JSON.stringify({
      input: query,
      model: "mistral-embed",
    }),
  });

  if (response.status === 200) {
    const data = await response.json();
    return data.data[0].embedding;
  }
  throw new Error(`Failed to get embedding: ${response.status}`);
}

async function findSimilarCandidates(embedding: number[]) {
  try {
    const candidates = await Candidate.aggregate([
      {
        $vectorSearch: {
          queryVector: embedding,
          path: "description_embedding",
          numCandidates: 50,
          limit: 3,
          index: "cadidateDescriptionIndex",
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
        },
      },
    ]);

    return candidates;
  } catch (error) {
    console.error("Error finding similar candidates:", error);
    throw new Error("Failed to find similar candidates");
  }
}
