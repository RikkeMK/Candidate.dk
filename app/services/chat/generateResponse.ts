import { z } from "zod";
import mistral from "~/mistral.server";
import Candidate from "~/db/models/Candidate";
import { getUserData, requireRecruiter } from "../auth.server";
import Recruiter from "~/db/models/Recruiter";
import { ToolTypes } from "@mistralai/mistralai/models/components";

const responseSchema = z.object({
  response: z.string(),
});

export type Response = z.infer<typeof responseSchema>;

/**
 * Generates a response from the AI assistant for recruiter queries.
 *
 * This function implements Mistral's 4-step function calling process:
 * 1. Define tools and query - Set up available functions and system prompt
 * 2. Model decides whether to use tools - Mistral determines if candidate search is needed
 * 3. Execute function if called - Run vector search for candidates if requested
 * 4. Generate final response - Create contextual answer based on results
 *
 * The AI can either:
 * - Provide general recruitment advice without tools
 * - Search for candidates using vector embeddings when specifically requested
 *
 * @param message - The current user message/query
 * @param previousMessages - Array of previous conversation messages for context
 * @param request - HTTP request object for authentication and user data
 * @returns Object containing AI response and optional candidate results
 */
export async function generateResponse({
  message,
  previousMessages = [],
  request,
}: {
  message?: string;
  previousMessages?: Array<{ type: "user" | "assistant"; text: string }>;
  request: Request;
}) {
  // Validate input - message is required for generating any response
  if (!message) {
    throw new Error("Message is required");
  }

  // Security check - ensure only authenticated recruiters can use this function
  await requireRecruiter(request);

  // Get user data from the authenticated session
  const userData = await getUserData(request);
  if (!userData) {
    throw new Error("User data not found");
  }

  // Fetch recruiter-specific information (company, location) for personalization
  const user = await Recruiter.findOne({
    userId: userData._id,
  });

  // ==================== STEP 1: DEFINE TOOLS AND QUERY ====================
  // Define the function/tool that Mistral can optionally call for candidate search
  // This follows Mistral's function calling schema specification
  const tools = [
    {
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
                "The search query describing what kind of candidates to find (e.g., 'JavaScript developers', 'marketing interns', 'designers with UX experience', 'computer science students')",
            },
          },
          required: ["query"],
        },
      },
    },
  ];

  // Create personalized system prompt with recruiter's information
  // This gives the AI context about who it's helping and how to behave
  const systemPrompt = `
You are a helpful and professional assistant that supports recruiters in finding the best candidates for their internship and job openings.

Respond in the same language as the recruiter's query. The recruiter may write in English or Danish.

The recruiter is a ${userData.role} named ${userData.firstName} ${userData.lastName}, representing the company ${user?.companyName}, located in ${user?.address}.

You can help with:
- Finding candidates using the search_candidates function when they ask for specific people or skills
- General recruitment advice and questions
- Hiring best practices
- Interview tips
- Job posting advice
- Any other professional assistance

Use the search_candidates tool ONLY when the recruiter is specifically asking to find candidates, looking for people with certain skills, education, or requesting candidate recommendations.

For general questions about recruitment, hiring advice, or casual conversation, respond directly without using any tools.

The tone should be friendly, professional, and supportive.
`;

  // Build the conversation context for Mistral
  // This includes system prompt, conversation history, and current message
  const messages: any[] = [
    { role: "system" as const, content: systemPrompt },
    // Include previous conversation messages to maintain context
    // This allows the AI to reference earlier parts of the conversation
    ...previousMessages.map((msg) => ({
      role: msg.type === "user" ? ("user" as const) : ("assistant" as const),
      content: msg.text,
    })),
    // Add the current user message at the end
    { role: "user" as const, content: message },
  ];

  // Rate limiting delay to avoid overwhelming the Mistral API
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // ==================== STEP 2: MODEL DECIDES WHETHER TO USE TOOLS ====================
  // Send the conversation to Mistral with available tools
  // toolChoice: "auto" lets Mistral decide whether to call the search function
  const response = await mistral.chat.complete({
    model: "mistral-small-latest",
    messages: messages,
    tools: tools,
    toolChoice: "auto", // Let the model decide whether to use tools
  });

  const assistantMessage = response.choices?.[0].message;

  // ==================== STEP 3: EXECUTE FUNCTION IF CALLED ====================
  // Check if Mistral decided to call the search_candidates function
  if (assistantMessage?.toolCalls && assistantMessage.toolCalls.length > 0) {
    const toolCall = assistantMessage.toolCalls[0];

    // Process the search_candidates function call
    if (toolCall.function.name === "search_candidates") {
      // Parse the function arguments (search query) from Mistral
      const functionParams =
        typeof toolCall.function.arguments === "string"
          ? JSON.parse(toolCall.function.arguments)
          : toolCall.function.arguments;

      // Execute the actual candidate search using vector embeddings
      // This involves: query → embedding → vector search → candidate results
      const similarCandidates = await searchCandidatesFunction(
        functionParams.query,
      );

      // Add the tool call and results back to the conversation
      // This lets Mistral know what the search found and craft a response
      messages.push(assistantMessage);
      messages.push({
        role: "tool" as const,
        name: "search_candidates",
        content: JSON.stringify({
          count: similarCandidates.length,
          // Note: We don't include candidate details here since they're shown in UI
          message: `Found ${similarCandidates.length} potential candidates matching the search criteria. The candidates are displayed in the interface for the recruiter to review.`,
        }),
        toolCallId: toolCall.id,
      });

      // Another rate limiting delay before final response
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // ==================== STEP 4: MODEL GENERATES FINAL ANSWER ====================
      // Send the updated conversation (including tool results) back to Mistral
      // for a final contextual response
      const finalResponse = await mistral.chat.complete({
        model: "mistral-small-latest",
        messages: messages,
      });

      // Return both the AI response and the candidate results
      // The UI will display candidates separately from the chat message
      return {
        message: { response: finalResponse.choices?.[0].message.content || "" },
        similarCandidates: similarCandidates,
      };
    }
  }

  // ==================== NO TOOL USED - DIRECT RESPONSE ====================
  // If Mistral didn't call any tools, return the direct response
  // This happens for general questions, advice, or casual conversation
  return {
    message: { response: assistantMessage?.content || "" },
    similarCandidates: undefined, // No candidates since no search was performed
  };
}

/**
 * Executes the candidate search function when called by Mistral.
 * This function handles the complete search pipeline:
 * 1. Convert search query to vector embedding
 * 2. Perform vector search in MongoDB
 * 3. Return formatted candidate results
 *
 * @param query - The search query string from Mistral (e.g., "JavaScript developers")
 * @returns Array of candidate objects matching the search criteria
 */
async function searchCandidatesFunction(query: string) {
  try {
    // Convert the search query into a vector embedding
    // This transforms text like "JavaScript developers" into numerical vectors
    // that can be compared mathematically with candidate profile embeddings
    await new Promise((resolve) => setTimeout(resolve, 1000)); // Rate limiting
    const embedding = await getEmbedding(query);

    // Perform vector similarity search against candidate database
    // This finds candidates whose profile embeddings are most similar
    // to the search query embedding
    const candidates = await findSimilarCandidates(embedding);

    return candidates;
  } catch (error) {
    console.error("Error searching candidates:", error);
    throw new Error("Failed to search candidates");
  }
}

/**
 * Converts a text query into a numerical vector embedding using Mistral's embedding model.
 * Embeddings are dense vector representations that capture semantic meaning,
 * allowing for similarity comparisons between different pieces of text.
 *
 * @param query - The text query to convert to an embedding
 * @returns Array of numbers representing the text as a vector
 */
async function getEmbedding(query: string) {
  try {
    // Use Mistral's embedding model to convert text to vector
    // The "mistral-embed" model creates 1024-dimensional vectors
    const response = await mistral.embeddings.create({
      model: "mistral-embed",
      inputs: query,
    });

    // Validate that we received a valid embedding
    if (!response.data?.[0].embedding) {
      throw new Error("Could not embed the query");
    }

    return response.data?.[0].embedding;
  } catch (error) {
    console.error("Error getting embedding:", error);
    throw new Error("Failed to get embedding");
  }
}

/**
 * Performs vector similarity search in MongoDB to find candidates whose profiles
 * are most similar to the search query embedding.
 *
 * Uses MongoDB's $vectorSearch aggregation stage with Atlas Vector Search,
 * which computes cosine similarity between the query vector and stored embeddings.
 *
 * @param embedding - The numerical vector representation of the search query
 * @returns Array of candidate objects with basic profile information
 */
async function findSimilarCandidates(embedding: number[]) {
  try {
    const candidates = await Candidate.aggregate([
      {
        // MongoDB Atlas Vector Search stage
        // Finds candidates with embeddings most similar to the query embedding
        $vectorSearch: {
          queryVector: embedding, // The search query as a vector
          path: "embeddings", // Field containing candidate embeddings
          numCandidates: 50, // Number of candidates to consider
          limit: 3, // Return top 3 matches
          index: "embeddingsIndex", // Vector search index name
        },
      },
      {
        // Filter out candidates who are not visible or are blocked
        $match: {
          visible: true, // Only show publicly visible candidates
          blocked: false, // Exclude blocked candidates
        },
      },
      {
        // Join with users collection to get candidate's personal information
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        // Convert user array to object (since there's only one user per candidate)
        $unwind: "$user",
      },
      {
        // Join with educations collection to get education details
        $lookup: {
          from: "educations",
          localField: "educationId",
          foreignField: "_id",
          as: "education",
        },
      },
      {
        // Convert education array to object
        $unwind: "$education",
      },
      {
        // Project only the fields needed for the candidate cards in the UI
        $project: {
          _id: 1, // Candidate ID for links
          firstName: "$user.firstName", // From users collection
          lastName: "$user.lastName", // From users collection
          education: "$education.title", // From educations collection
          avatar: "$user.avatar", // Profile picture from users collection
        },
      },
    ]);

    return candidates;
  } catch (error) {
    console.error("Error finding similar candidates:", error);
    throw new Error("Failed to find similar candidates");
  }
}
