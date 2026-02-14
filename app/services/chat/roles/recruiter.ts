import { z } from "zod";
import type {
  AssistantMessage,
  SystemMessage,
  Tool,
  ToolMessage,
  UserMessage,
} from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate, { type CandidateType } from "~/db/models/Candidate";
import Recruiter from "~/db/models/Recruiter";
import type { QueryFilter } from "mongoose";
import { getUserData, requireRecruiter } from "~/services/auth.server";
import { mistralClient } from "~/services/chat/client";
import { toChatErrorMessage } from "~/services/chat/errors";
import type { RecruiterFilters } from "~/services/chat/types";
import {
  formatUserMessage,
  formatSystemMessage,
  formatToolMessage,
  buildConversationHistory,
} from "~/utils/ai/messageFormatters";
import {
  extractResponseContent,
  isResponseEmpty,
} from "~/utils/ai/responseValidators";

const searchCandidatesSchema = z.object({
  query: z.string(),
});

type Messages =
  | (SystemMessage & { role: "system" })
  | (UserMessage & { role: "user" })
  | (AssistantMessage & { role: "assistant" })
  | (ToolMessage & { role: "tool" });

async function getRecruiterPromptContext(request: Request) {
  await requireRecruiter(request);

  const userData = await getUserData(request);
  if (!userData) {
    throw new Error("User data not found");
  }

  const user = await Recruiter.findOne({
    userId: userData._id,
  });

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

  return { systemPrompt, tools };
}

export async function buildRecruiterStreamMessages(
  request: Request,
  message: string,
  previousMessages: Array<{ type: "user" | "assistant"; text: string }> = [],
): Promise<
  Array<
    | (SystemMessage & { role: "system" })
    | (UserMessage & { role: "user" })
    | (AssistantMessage & { role: "assistant" })
  >
> {
  const { systemPrompt } = await getRecruiterPromptContext(request);

  return [
    formatSystemMessage(systemPrompt) as SystemMessage & { role: "system" },
    ...buildConversationHistory(previousMessages).map((msg) =>
      msg.role === "user"
        ? (msg as UserMessage & { role: "user" })
        : (msg as AssistantMessage & { role: "assistant" }),
    ),
    formatUserMessage(message) as UserMessage & { role: "user" },
  ];
}

export async function getRecruiterChatReply({
  message,
  previousMessages = [],
  filters = { seekingJob: [], education: [] },
  request,
}: {
  message?: string;
  previousMessages?: Array<{ type: "user" | "assistant"; text: string }>;
  filters?: RecruiterFilters;
  request: Request;
}) {
  if (!message) {
    throw new Error("Message is required");
  }

  if (!mistralClient) {
    throw new Error("Mistral client not initialized");
  }

  const { systemPrompt, tools } = await getRecruiterPromptContext(request);

  const messages: Messages[] = [
    formatSystemMessage(systemPrompt) as SystemMessage & { role: "system" },
    ...buildConversationHistory(previousMessages).map((msg) =>
      msg.role === "user"
        ? (msg as UserMessage & { role: "user" })
        : (msg as AssistantMessage & { role: "assistant" }),
    ),
    formatUserMessage(message) as UserMessage & { role: "user" },
  ];

  await new Promise((resolve) => setTimeout(resolve, 1000));

  try {
    const response = await mistralClient.chat.complete({
      model: "mistral-small-latest",
      messages,
      tools,
      toolChoice: "auto",
    });

    const assistantMessage = response.choices?.[0].message;

    if (!assistantMessage?.toolCalls?.length) {
      const content = extractResponseContent(assistantMessage ?? "");
      if (isResponseEmpty(content)) {
        return {
          message: {
            error:
              "We couldn't generate a response right now. Please try again.",
          },
        };
      }
      return {
        message: { response: content },
      };
    }

    messages.push({
      ...assistantMessage,
      role: "assistant" as const,
    });

    const similarCandidatesResults: any[] = [];

    for (const toolCall of assistantMessage.toolCalls) {
      if (toolCall.function.name === "search_candidates") {
        const functionParams = searchCandidatesSchema.parse(
          typeof toolCall.function.arguments === "string"
            ? JSON.parse(toolCall.function.arguments)
            : toolCall.function.arguments,
        );

        const similarCandidates = await searchCandidates({
          query: functionParams.query,
          filters,
        });

        similarCandidatesResults.push(similarCandidates);

        messages.push(
          formatToolMessage(
            "search_candidates",
            JSON.stringify({
              count: similarCandidates.length,
              message: `Found ${similarCandidates.length} potential candidates matching the search criteria. The candidates are displayed in the interface for the recruiter to review.`,
            }),
            toolCall.id ?? "",
          ),
        );
      }
    }

    const allSimilarCandidates = similarCandidatesResults.flat();

    await new Promise((resolve) => setTimeout(resolve, 1000));

    const finalResponse = await mistralClient.chat.complete({
      model: "mistral-small-latest",
      messages,
    });

    const finalContent = extractResponseContent(
      finalResponse.choices?.[0].message ?? "",
    );
    if (isResponseEmpty(finalContent)) {
      return {
        message: {
          error: "We couldn't generate a response right now. Please try again.",
        },
        similarCandidates: allSimilarCandidates,
      };
    }

    return {
      message: { response: finalContent },
      similarCandidates: allSimilarCandidates,
    };
  } catch (error) {
    console.error("Error generating response:", error);
    return {
      message: {
        error: toChatErrorMessage(error),
      },
    };
  }
}

async function searchCandidates({
  query,
  filters,
}: {
  query: string;
  filters: RecruiterFilters;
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

async function getEmbedding(query: string) {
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

async function findSimilarCandidates({
  embedding,
  filters,
}: {
  embedding: number[];
  filters: RecruiterFilters;
}) {
  try {
    const matchQuery: QueryFilter<CandidateType> = {
      visible: true,
      blocked: false,
      score: { $gte: 0.8 },
    };

    if (filters.seekingJob.length > 0) {
      const seeking = filters.seekingJob.map((job) => ({
        [`${job}.searching`]: true,
      }));
      matchQuery.$or = seeking;
    }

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
