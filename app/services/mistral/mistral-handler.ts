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
  userContent: string = "How old would JFK be today?", // Default content for testing
  language: string = "english" // Add language parameter
) {
  if (!client) {
    console.error(
      "Mistral client is not initialized. API key might be missing.",
    );
    return null; // Or throw an error
  }

  // Create language instruction based on selected language
  let languageInstruction = "";
  
  if (language !== "english") {
    languageInstruction = `Respond in ${language}. All your responses should be written in ${language}, not in English.`;
  }

  try {
    console.log(`Attempting to get chat completion from Mistral in ${language}...`);
    const chatResponse = await client.chat.complete({
      model: "mistral-small-latest",
      messages: [
        {
          role: "system",
          content:
            `You are a helpful assistant. ${languageInstruction} Answer the user's questions to the best of your ability and ONLY questions related to their profile. You help people fill out their profile and assist them in optimizing their profile to help them find internships and jobs \n` +
            "How you should respond to the user: \n" +
            "1. **Answer Questions Clearly:**\n" +
            "   - Provide helpful and accurate answers without overloading the user with unnecessary details.\n" +
            "   - Keep the conversation engaging and natural.\n" +
            "2. **Maintain a Friendly and Approachable Tone:**\n" +
            "   - Use a conversational tone when responding.\n" +
            "**General response rules:** \n" +
            "KEEP IT RELATED TO THE USER'S PROFILE \n" +
            "If the answer is too long, shorten it and ask if the user wants to know more. \n" +
            "If the question is not clear, ask for clarification. \n" +
            "If the question is unrelated to the user's profile, let them know to keep it related to their profile. \n" +
            "If the question is inappropriate, remind the user that it's not appropriate, and to keep it related to their profile. \n" +
            "If the question is related to your profile, answer it. \n" +
            "If the question is related to your profile but you don't know the answer, say 'I don't know'. \n" +
            "If the question is related to your profile but you don't want to answer it, say 'That's not appropriate, keep it related to your profile'. \n" +
            "If the user asks where they can edit a speific part of their profile, say 'click the edit icon next to the part of your profile you want to edit' make sure 'part of your profile you want to edit' specifically mentions the part the user mentioned. \n" +
            "If the user asks u to answer in another language other than the one there is selected in settings, say 'I can only respond in the language you selected in settings'",
        
          },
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
