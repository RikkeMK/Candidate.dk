import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import type { QueryFilter } from "mongoose";
import Candidate, { type CandidateType } from "~/db/models/Candidate";
import { requireMistralClient } from "~/services/chat/client";

export const searchCandidatesTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "search_candidates",
    description:
      "Search for candidates based on skills, experience, education, or job requirements. Use this when the recruiter is looking for specific candidates, asking to find people with certain skills, or requesting candidate recommendations.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description:
            "The search query describing what kind of candidates to find (e.g., 'JavaScript developers', 'marketing interns', 'designers with UX experience', 'computer science students').",
        },
      },
      required: ["query"],
    },
  },
};

export async function searchCandidates({ query }: { query: string }) {
  try {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const embedding = await getEmbedding(query);

    const candidates = await findSimilarCandidates({ embedding });

    return candidates;
  } catch (error) {
    console.error("Error searching candidates:", error);
    throw new Error(
      "We couldn't find matching candidates at the moment. Please try a different search or try again.",
    );
  }
}

async function getEmbedding(query: string) {
  const mistralClient = requireMistralClient();
  try {
    if (!mistralClient) {
      throw new Error("Mistral client not initialized");
    }

    const response = await mistralClient.embeddings.create({
      model: "mistral-embed",
      inputs: query,
    });

    if (!response.data?.[0].embedding) {
      throw new Error("Could not embed the query");
    }

    return response.data?.[0].embedding;
  } catch (error) {
    console.error("Error getting embedding:", error);
    throw new Error("We couldn't process your search. Please try again.");
  }
}

async function findSimilarCandidates({ embedding }: { embedding: number[] }) {
  try {
    const matchQuery: QueryFilter<CandidateType> = {
      visible: true,
      blocked: false,
      score: { $gte: 0.8 },
    };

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
        $addFields: {
          score: {
            $meta: "vectorSearchScore",
          },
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
        $match: matchQuery,
      },
      {
        $project: {
          _id: 1,
          firstName: "$user.firstName",
          lastName: "$user.lastName",
          education: "$education.title",
          avatar: "$user.avatar",
          portfolioLink: 1,
          seeking: 1,
          description: 1,
          city: 1,
          linkedinLink: 1,
          fullTime: 1,
          partTime: 1,
          internship: 1,
          score: 1,
        },
      },
    ]);

    return candidates;
  } catch (error) {
    console.error("Error finding similar candidates:", error);
    throw new Error(
      "We couldn't find any matching candidates. Please try again.",
    );
  }
}
