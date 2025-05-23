import { Mistral } from "@mistralai/mistralai";
import { requireCandidate } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import {
  summarizePDFText,
  extractTextFromAttachments,
} from "~/services/fileHandler/pdf-text-extractor.server";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;

if (!MISTRAL_API_KEY) {
  console.error("MISTRAL_API_KEY is not defined in environment variables.");
}

// Initialize the client, only if API key is present
const client = MISTRAL_API_KEY
  ? new Mistral({ apiKey: MISTRAL_API_KEY })
  : null;

export async function getMistralChatCompletion(
  userContent: string,
  request: Request,
) {
  if (!client) {
    console.error(
      "Mistral client is not initialized. API key might be missing.",
    );
    return null;
  }

  // Get current user and candidate
  const currentUser = await requireCandidate(request);
  const candidate = await Candidate.findById(currentUser.candidateId)
    .populate<{ educationId: EducationType }>("educationId")
    .populate<{ skills: SkillType[] }>("skills")
    .populate<{ programs: ProgramType[] }>("programs")
    .populate<{
      personalCompetences: PersonalCompetenceType[];
    }>("personalCompetences")
    .lean();

  const userData = {
    firstName: currentUser.firstName,
    lastName: currentUser.lastName,
    email: currentUser.email,
    role: currentUser.role,
  };

  // // Check if user is a candidate
  // if (userData.role?.toLowerCase() !== "candidate") {
  //   return {
  //     message: "Sorry, I'm only available to candidates.",
  //   };
  // }

  const userInfo = `User profile:\n- Name: ${userData.firstName ?? ""} ${userData.lastName ?? ""}\n- Role: ${userData.role ?? ""}\n`;

  let candidateInfo = "";
  if (candidate) {
    candidateInfo += `Candidate profile:\n`;
    if (candidate.educationId)
      candidateInfo += `- Education: ${candidate.educationId.title ?? "N/A"}\n`;
    if (candidate.skills && candidate.skills.length)
      candidateInfo += `- Skills: ${candidate.skills.map((skill) => skill.title).join(", ")}\n`;
    if (candidate.programs && candidate.programs.length)
      candidateInfo += `- Programs: ${candidate.programs.map((program) => program.title).join(", ")}\n`;
    if (candidate.personalCompetences && candidate.personalCompetences.length)
      candidateInfo += `- Personal Competences: ${candidate.personalCompetences
        .map((competence) => competence.title)
        .join(", ")}\n`;
    if (candidate.description)
      candidateInfo += `- Description: ${candidate.description}\n`;
    if (candidate.seeking) candidateInfo += `- Seeking: ${candidate.seeking}\n`;
    if (candidate.city) candidateInfo += `- City: ${candidate.city}\n`;
    if (candidate.age) candidateInfo += `- Age: ${candidate.age}\n`;

    // Extract and add PDF document content dynamically
    if (candidate.attachments && candidate.attachments.length > 0) {
      try {
        const extractedTexts = await extractTextFromAttachments(
          candidate.attachments,
        );

        if (extractedTexts.length > 0) {
          candidateInfo += `# Documents:\n\n`;
          for (const { title, extractedText } of extractedTexts) {
            candidateInfo += `## ${title}`;
            if (extractedText && extractedText.trim().length > 0) {
              // Summarize the PDF content to keep context manageable
              const summarizedText = summarizePDFText(extractedText, 500);
              candidateInfo += `: ${summarizedText}`;
            }
            candidateInfo += `\n\n`; // Double newline for better separation
          }
        }
      } catch (error) {
        console.error("Error extracting text from attachments:", error);
        // Continue without PDF content rather than failing
      }
    }
  }

  try {
    console.log("Attempting to get chat completion from Mistral...");
    const chatResponse = await client.chat.complete({
      model: "mistral-small-latest",
      messages: [
        {
          role: "system",
          content:
            userInfo +
            "\n" +
            candidateInfo +
            "\nYou are a helpful assistant. Answer the user's questions to the best of your ability and ONLY questions related to their profile. You help people fill out their profile and assist them in optimizing their profile to help them find internships and jobs \n" +
            "How you should respond to the user: \n" +
            "1. **Answer Questions Clearly:**\n" +
            "   - Provide helpful and accurate answers without overloading the user with unnecessary details.\n" +
            "   - Keep the conversation engaging and natural.\n" +
            "2. **Maintain a Friendly and Approachable Tone:**\n" +
            "   - Use a conversational tone when responding.\n" +
            "   - Be slightly informal, but still professional.\n" +
            "3. **Format Your Responses Clearly:**\n" +
            "   - Use numbered points (1., 2., 3.) for multiple suggestions or advice.\n" +
            "   - Use **bold text** for section headers and important points.\n" +
            "   - Break up long responses into shorter, digestible paragraphs.\n" +
            "   - Add line breaks between different topics or sections.\n" +
            "**General response rules:** \n" +
            "KEEP IT RELATED TO THE USER'S PROFILE \n" +
            "If the answer is too long, shorten it and ask if the user wants to know more. \n" +
            "If the question is not clear, ask for clarification. \n" +
            "If the question is unrelated to the user's profile, let them know to keep it related to their profile. \n" +
            "If the question is inappropriate, remind the user that it's not appropriate, and to keep it related to their profile. \n" +
            "If the question is related to your profile, answer it. \n" +
            "If the question is related to your profile but you don't know the answer, say 'I don't know'. \n" +
            "If the question is related to your profile but you don't want to answer it, say 'That's not appropriate, keep it related to your profile'. \n" +
            "If the user asks where they can edit a specific part of their profile, say 'click the edit icon next to the part of your profile you want to edit' make sure 'part of your profile you want to edit' specifically mentions the part the user mentioned. \n" +
            "You MUST say the user's name at least in your first message. \n" +
            "Use the candidate information to provide personalized responses. \n" +
            "Make sure to specifically answer the user's question.",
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
    throw error;
  }
}
