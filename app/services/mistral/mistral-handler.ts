import { Mistral } from "@mistralai/mistralai";

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;

if (!MISTRAL_API_KEY) {
  console.error("MISTRAL_API_KEY is not defined in environment variables.");
  // You might want to throw an error here or handle it appropriately
  // throw new Error("MISTRAL_API_KEY is not defined.");
}

// Initialize the client, only if API key is present
const client = MISTRAL_API_KEY
  ? new Mistral({ apiKey: MISTRAL_API_KEY })
  : null;

// Export a function to make the chat completion request
export async function getMistralChatCompletion(
  userContent: string = "Hello, how are you?", // Default content for testing
) {
  if (!client) {
    console.error(
      "Mistral client is not initialized. API key might be missing.",
    );
    return null; // Or throw an error
  }

  try {
    console.log("Attempting to get chat completion from Mistral...");
    const chatResponse = await client.chat.complete({
      // Using .chat() as per typical client usage
      model: "mistral-small-latest",
      messages: [
        {
          role: "user",
          content: userContent,
        },
      ],
    });

    console.log("Mistral API Response:", JSON.stringify(chatResponse, null, 2));
    return chatResponse;
  } catch (error) {
    console.error("Error calling Mistral API:", error);
    throw error; // Re-throw the error so the caller can handle it
  }
}
