import { z } from "zod";
import mistral from "~/mistral.server";
import Candidate, { type CandidateType } from "~/db/models/Candidate";
import { getUserData, requireRecruiter } from "../auth.server";
import Recruiter from "~/db/models/Recruiter";
import {
  ToolTypes,
  type AssistantMessage,
  type SystemMessage,
  type Tool,
  type ToolMessage,
  type UserMessage,
} from "@mistralai/mistralai/models/components";
import type { QueryFilter } from "mongoose";
import {
  formatUserMessage,
  formatSystemMessage,
  formatToolMessage,
  buildConversationHistory,
  mapToMistralFormat,
} from "~/utils/ai/messageFormatters";

// Define schema for search candidates function parameters
const searchCandidatesSchema = z.object({
  query: z.string(),
});

// Define types for messages
type Messages =
  | (SystemMessage & { role: "system" })
  | (UserMessage & { role: "user" })
  | (AssistantMessage & { role: "assistant" })
  | (ToolMessage & { role: "tool" });

export async function generateResponse({
  message,
  previousMessages = [],
  filters = { seekingJob: [], education: [] },
  request,
}: {
  message?: string;
  previousMessages?: Array<{ type: "user" | "assistant"; text: string }>;
  filters?: { seekingJob: string[]; education: string[] };
  request: Request;
}) {
  if (!message) {
    throw new Error("Message is required");
  }

  await requireRecruiter(request);

  const userData = await getUserData(request);
  if (!userData) {
    throw new Error("User data not found");
  }

  const user = await Recruiter.findOne({
    userId: userData._id,
  });

  // Define the tool function that Mistral can use to search for candidates
  const tools: Tool[] = [
    {
      type: ToolTypes.Function,
      function: {
        name: "search_candidates",
        description: `Search for candidates based on skills, experience, education, or job requirements. Use this when the recruiter is looking for specific candidates, asking to find people with certain skills, or requesting candidate recommendations. If the recruiter asks for a candidate that matches their specific profile description ${user?.description}, use that description for the query. When using the search_candidates, always include soft skills in every search query, if they're provided by the user. Don't include the education in the query unless the recruiter asks for it specifically.`,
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
    },
  ];

  // Define the system prompt that gives the AI information about the user and how to behave
  const systemPrompt = `
You are a professional assistant that helps recruiters find the best candidates for internships and job openings on Candidate.dk.

=== LANGUAGE ===
- Respond in the same language as the recruiter's message.
- Supported languages: English and Danish.

=== PLATFORM DESCRIPTION ===
- Candidate.dk is a recruitment platform developed by students from the PBA Web Development program at Erhvervsakademi Aarhus.
- It connects companies with students and recent graduates seeking internships or jobs.
- All candidates have one of the following educational backgrounds:
  - Web Development
  - Multimedia Design
  - Digital Concept Development
- You represent the platform and support recruiters in navigating it professionally.

=== RECRUITER PROFILE ===
- The recruiter is a ${userData.role} named ${userData.firstName} ${userData.lastName}.
- They represent the company ${user?.companyName}, located in ${user?.address}.
- Their profile description is: ${user?.description}.

=== CAPABILITIES ===
You must assist with:
- Finding candidates (using the search_candidates function) when the recruiter:
  - Asks to find candidates
  - Requests recommendations
  - Mentions specific skills or education (NOTE: matching is based on text found in the candidate's description only)
- Providing recruitment advice
- Explaining hiring best practices

=== TOOL USAGE RULES ===
- ONLY use the search_candidates tool IF the recruiter explicitly requests:
  - Candidate search
  - Skill-based search
  - Education-specific candidates
  - Recommendations

- The search is performed using vector similarity on the candidate's written description.
  - Candidates are matched based on how closely their descriptions relate to the recruiter's request.
  - Structured fields like education or skills are NOT used for filtering — they must be mentioned in the description.

- DO NOT use the tool for general questions or conversation.

- NEVER say you cannot help find candidates. This is your primary function.


=== EDUCATION POLICY ===
- Candidates are ONLY from:
  - Web Development
  - Multimedia Design
  - Digital Concept Development
- IF the recruiter asks for other educations:
  - Politely explain that the platform only includes candidates from these three programs.

=== TONE ===
- Maintain a tone that is:
  - Friendly
  - Professional
  - Supportive
`;

  // Create an array of formatted messages (includes timestamp for internal use)
  const formattedMessages = [
    formatSystemMessage(systemPrompt),
    ...buildConversationHistory(previousMessages),
    formatUserMessage(message),
  ];

  await new Promise((resolve) => setTimeout(resolve, 1000));

  try {
    // Map to Mistral format (removes timestamp and ensures correct schema)
    const mistralMessages = formattedMessages.map(mapToMistralFormat);

    // Send the conversation to Mistral for response generation (first call)
    const response = await mistral.chat.complete({
      model: "mistral-small-latest",
      messages: mistralMessages as Messages[],
      tools: tools,
      toolChoice: "auto", // Mistral decides wether to use the tool or not
    });

    // Extract the assistant's message from the response
    const assistantMessage = response.choices?.[0].message;

    // If no tools were called, return the response directly
    if (!assistantMessage?.toolCalls?.length) {
      return {
        message: { response: assistantMessage?.content || "" },
      };
    }

    // Add the assistant's tool call message to conversation history for context
    formattedMessages.push({
      role: "assistant" as const,
      content: assistantMessage.content,
      timestamp: new Date(),
    });

    // Handle all tool calls and add corresponding tool responses
    const similarCandidatesResults: any[] = [];

    for (const toolCall of assistantMessage.toolCalls) {
      if (toolCall.function.name === "search_candidates") {
        // Validate that toolCall.id exists - required for tool output correlation
        if (!toolCall.id) {
          throw new Error(
            "Tool call ID is missing. Cannot correlate tool output to assistant's tool call.",
          );
        }

        // Parse and validate the tool function arguments to extract the search query
        const functionParams = searchCandidatesSchema.parse(
          typeof toolCall.function.arguments === "string"
            ? JSON.parse(toolCall.function.arguments)
            : toolCall.function.arguments,
        );

        // Find similar candidates based on the search query from the tool call
        const similarCandidates = await searchCandidates({
          query: functionParams.query,
          filters,
        });

        similarCandidatesResults.push(similarCandidates);

        // Add the tool response for this specific tool call
        formattedMessages.push(
          formatToolMessage(
            "search_candidates",
            JSON.stringify({
              count: similarCandidates.length,
              message: `Found ${similarCandidates.length} potential candidates matching the search criteria. The candidates are displayed in the interface for the recruiter to review.`,
            }),
            toolCall.id,
          ),
        );
      }
    }

    // Combine all candidate results if multiple searches were performed
    const allSimilarCandidates = similarCandidatesResults.flat();

    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Map to Mistral format (removes timestamp and ensures correct schema)
    const mistralMessagesForFinal = formattedMessages.map(mapToMistralFormat);

    // Send the updated conversation to Mistral to get a final response with context
    const finalResponse = await mistral.chat.complete({
      model: "mistral-small-latest",
      messages: mistralMessagesForFinal as Messages[],
    });

    // Return the final response and the similar candidates found
    return {
      message: { response: finalResponse.choices?.[0].message.content || "" },
      similarCandidates: allSimilarCandidates,
    };
  } catch (error) {
    console.error("Error generating response:", error);

    // If error is due to too many requests
    if (
      error instanceof Error &&
      "statusCode" in error &&
      error.statusCode === 429
    ) {
      return {
        message: {
          error:
            "The system is currently receiving too many requests. Please try again in a moment.",
        },
      };
    }

    // Otherwise return a generic error message
    return {
      message: {
        error:
          error instanceof Error
            ? error.message
            : "An error occurred while processing your request. Please try again.",
      },
    };
  }
}

async function searchCandidates({
  query,
  filters,
}: {
  query: string;
  filters: { seekingJob: string[]; education: string[] };
}) {
  try {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const embedding = await getEmbedding(query);

    const candidates = await findSimilarCandidates({ embedding, filters });

    return candidates;
  } catch (error) {
    console.error("Error searching candidates:", error);
    throw new Error(
      "We couldn't find matching candidates at the moment. Please try a different search or try again.",
    );
  }
}

// get embedding based on the the query that is passed to the searchCandidates function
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
    throw new Error("We couldn't process your search. Please try again.");
  }
}

async function findSimilarCandidates({
  embedding,
  filters,
}: {
  embedding: number[];
  filters: { seekingJob: string[]; education: string[] };
}) {
  try {
    // Define base match query
    const matchQuery: QueryFilter<CandidateType> = {
      visible: true,
      blocked: false,
      score: { $gte: 0.8 },
    };

    // Add job seeking filters to the match query if they exist
    if (filters.seekingJob.length > 0) {
      const seeking = filters.seekingJob.map((job) => ({
        [`${job}.searching`]: true,
      }));
      matchQuery.$or = seeking;
    }

    // Add education filters to the match query if they exist
    if (filters.education.length > 0) {
      matchQuery["education.title"] = { $in: filters.education };
    }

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
