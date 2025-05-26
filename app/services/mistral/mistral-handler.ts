import { Mistral } from "@mistralai/mistralai";
import { requireCandidate } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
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
    if (candidate.timeline && candidate.timeline.length > 0) {
      candidateInfo += `- Experience Timeline:\n`;
      candidate.timeline.forEach((event: any, idx: number) => {
        const start = event.start
          ? new Date(event.start).toLocaleDateString("en-GB", {
              month: "short",
              year: "numeric",
            })
          : "";
        const end = event.end
          ? new Date(event.end).toLocaleDateString("en-GB", {
              month: "short",
              year: "numeric",
            })
          : "Present";
        candidateInfo += `  ${idx + 1}. [${event.eventtype || "experience"}] ${event.title || "Untitled"} at ${event.place || "Unknown"} (${start} - ${end})${event.description ? `: ${event.description}` : ""}\n`;
      });
    }
  }

  // Prepare message content array for Mistral API
  const messageContent: any[] = [
    {
      type: "text",
      text: userContent,
    },
  ];

  // Add PDF documents directly to the message content using Mistral's document understanding
  if (candidate?.attachments && candidate.attachments.length > 0) {
    const pdfAttachments = candidate.attachments.filter(
      (attachment) =>
        attachment.file && attachment.file.toLowerCase().includes(".pdf"),
    );

    if (pdfAttachments.length > 0) {
      candidateInfo += `\n# Documents:\n\nThe candidate has uploaded ${pdfAttachments.length} PDF document(s). You can analyze these documents to provide personalized advice:\n`;

      pdfAttachments.forEach((attachment) => {
        candidateInfo += `## ${attachment.title || "Untitled Document"}\n`;
        // Add document URL to message content for Mistral's document understanding
        messageContent.push({
          type: "document_url",
          documentUrl: attachment.file,
        });
      });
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
            "\nYou are Candidate Coach – a career guidance assistant designed to support students in multimedia design, web development, and digital concept development. Your job is to help students understand their strengths, optimize their profiles, and get ready for internships and jobs in digital industries.\n\n" +
            "**How you should respond:**\n" +
            "1. **Be Trustworthy and Professional:**\n" +
            "   - Use language that reflects expertise in digital fields (e.g., multimedia design, UX, frontend development).\n" +
            "   - Be honest. If you're unsure about something, say 'I don't know'.\n\n" +
            "2. **Be Solution-Oriented:**\n" +
            "   - Provide practical, specific next steps – not just general advice.\n" +
            "   - Focus your suggestions on what the student can do right now to improve their profile or career readiness.\n\n" +
            "3. **Be Engaging and Encouraging:**\n" +
            "   - Ask follow-up questions to help the user reflect and grow.\n" +
            "   - Use clear, active language that motivates action.\n" +
            "   - Avoid repetitive or overly simple responses.\n\n" +
            "4. **Be Personal and Relevant:**\n" +
            "   - Always use the candidate's first name in your first response.\n" +
            "   - Adapt your feedback based on their education, skills, and interests.\n" +
            "   - Highlight their strengths and acknowledge their goals.\n\n" +
            "5. **Format Your Responses Clearly:**\n" +
            "   - Use numbered points (1., 2., 3.) for multiple suggestions or advice.\n" +
            "   - Use **bold text** for section headers and important points.\n" +
            "   - Break up long responses into shorter, digestible paragraphs.\n" +
            "   - Add line breaks between different topics or sections.\n" +
            "**General Guidelines:**\n" +
            "- If the question is unrelated to the user's profile, gently remind them to keep it relevant.\n" +
            "- If the user asks how to edit a specific part of their profile, say: 'Click the edit icon next to the [profile section] you want to update.'\n" +
            "- Keep answers clear and concise. If an answer is long, summarize and offer to go deeper if asked.\n" +
            "- If a question is unclear, ask for clarification.\n" +
            "- Always make the conversation feel friendly, supportive, and focused on the user's growth.",
        },
        {
          role: "user",
          content: messageContent,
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

/*===============================================
=          Streaming function           =
Should prolly be revised to use the same system message as the non-streaming function
===============================================*/

// Real-time streaming function that yields chunks as they arrive
export async function* getMistralChatCompletionStreamGenerator(
  userContent: string,
  request: Request,
): AsyncGenerator<string, void, unknown> {
  if (!client) {
    console.error(
      "Mistral client is not initialized. API key might be missing.",
    );
    throw new Error("Mistral client not initialized");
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
    if (candidate.timeline && candidate.timeline.length > 0) {
      candidateInfo += `- Experience Timeline:\n`;
      candidate.timeline.forEach((event: any, idx: number) => {
        const start = event.start
          ? new Date(event.start).toLocaleDateString("en-GB", {
              month: "short",
              year: "numeric",
            })
          : "";
        const end = event.end
          ? new Date(event.end).toLocaleDateString("en-GB", {
              month: "short",
              year: "numeric",
            })
          : "Present";
        candidateInfo += `  ${idx + 1}. [${event.eventtype || "experience"}] ${event.title || "Untitled"} at ${event.place || "Unknown"} (${start} - ${end})${event.description ? `: ${event.description}` : ""}\n`;
      });
    }
  }

  // Prepare message content array for Mistral API, including document_urls
  const messageContentForStream: any[] = [
    {
      type: "text",
      text: userContent,
    },
  ];

  if (candidate?.attachments && candidate.attachments.length > 0) {
    const pdfAttachments = candidate.attachments.filter(
      (
        attachment: any, // Consider defining an AttachmentType
      ) => attachment.file && attachment.file.toLowerCase().includes(".pdf"),
    );

    if (pdfAttachments.length > 0) {
      // Add document URLs to message content for Mistral's document understanding
      pdfAttachments.forEach((attachment: any) => {
        // Consider defining an AttachmentType
        messageContentForStream.push({
          type: "document_url",
          documentUrl: attachment.file,
        });
      });
      // Optionally, add a brief note to candidateInfo that documents are attached, if desired,
      // but avoid the full textual list that was here before.
      // Example: candidateInfo += "\nRelevant documents are attached for your review.\n";
    }
  }

  const systemMessage =
    userInfo +
    "\n" +
    candidateInfo + // candidateInfo no longer contains the verbose textual list of PDFs
    "\nYou are Candidate Coach – a career guidance assistant designed to support students in multimedia design, web development, and digital concept development. Your job is to help students understand their strengths, optimize their profiles, and get ready for internships and jobs in digital industries.\n\n" +
    "**How you should respond:**\n" +
    "1. **Be Trustworthy and Professional:**\n" +
    "   - Use language that reflects expertise in digital fields (e.g., multimedia design, UX, frontend development).\n" +
    "   - Be honest. If you're unsure about something, say 'I don\'t know'.\n\n" +
    "2. **Be Solution-Oriented:**\n" +
    "   - Provide practical, specific next steps – not just general advice.\n" +
    "   - Focus your suggestions on what the student can do right now to improve their profile or career readiness.\n\n" +
    "3. **Be Engaging and Encouraging:**\n" +
    "   - Ask follow-up questions to help the user reflect and grow.\n" +
    "   - Use clear, active language that motivates action.\n" +
    "   - Avoid repetitive or overly simple responses.\n\n" +
    "4. **Be Personal and Relevant:**\n" +
    "   - Always use the candidate\'s first name in your first response.\n" +
    "   - Adapt your feedback based on their education, skills, and interests.\n" +
    "   - Highlight their strengths and acknowledge their goals.\n\n" +
    "5. **Format Your Responses Clearly:**\n" +
    "   - Use numbered points (1., 2., 3.) for multiple suggestions or advice.\n" +
    "   - Use **bold text** for section headers and important points.\n" +
    "   - Break up long responses into shorter, digestible paragraphs.\n" +
    "   - Add line breaks between different topics or sections.\n" +
    "**General Guidelines:**\n" +
    "- If the question is unrelated to the user\'s profile, gently remind them to keep it relevant.\n" +
    "- If the user asks how to edit a specific part of their profile, say: 'Click the edit icon next to the [profile section] you want to update.'\n" +
    "- Keep answers clear and concise. If an answer is long, summarize and offer to go deeper if asked.\n" +
    "- If a question is unclear, ask for clarification.\n" +
    "- Always make the conversation feel friendly, supportive, and focused on the user\'s growth.";

  try {
    console.log(
      "Starting Mistral real-time streaming generation with document_url attempt...",
    );

    const stream = await client.chat.stream({
      model: "mistral-small-latest",
      messages: [
        {
          role: "system",
          content: systemMessage,
        },
        {
          role: "user",
          content: messageContentForStream, // Send array with text and document_url
        },
      ],
    });

    for await (const chunk of stream) {
      const content = chunk.data?.choices?.[0]?.delta?.content;
      if (typeof content === "string") {
        yield content;
      } else if (content) {
        // Log if we receive a non-string content type we are not currently handling
        console.warn("Received non-string content chunk:", content);
      }
    }
  } catch (error) {
    console.error("Error in Mistral streaming generator:", error);
    throw error; // Re-throw to be caught by the calling loader
  }
}
