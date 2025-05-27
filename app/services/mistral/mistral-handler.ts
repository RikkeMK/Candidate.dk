import { Mistral } from "@mistralai/mistralai";
import { requireCandidate } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";

// --- Helper Types ---
interface AttachmentType {
  file?: string;
  title?: string;
  // add other fields if necessary
}

/*===============================================
=          Candidate type definition            =
===============================================*/

interface LeanCandidateType {
  _id: any; // Consider using mongoose.Types.ObjectId if imported
  educationId?: EducationType | null;
  skills?: SkillType[];
  programs?: ProgramType[];
  personalCompetences?: PersonalCompetenceType[];
  description?: string;
  seeking?: string;
  city?: string;
  age?: number;
  timeline?: any[]; // Define more specifically if possible, e.g., TimelineEventType[]
  attachments?: AttachmentType[];
  // Include other fields from the Candidate model that are accessed by the functions
}
// --- End Helper Types ---

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;

if (!MISTRAL_API_KEY) {
  console.error("MISTRAL_API_KEY is not defined in environment variables.");
}

// Initialize the client, only if API key is present
const client = MISTRAL_API_KEY
  ? new Mistral({ apiKey: MISTRAL_API_KEY })
  : null;

const LANGUAGE_MAP: Record<string, string> = {
  english: "English",
  danish: "Danish",
  spanish: "Spanish",
  german: "German",
};

// --- Helper Functions ---
function getTargetLanguage(language: string): string {
  return LANGUAGE_MAP[language.toLowerCase()] || "English";
}

function createLanguageInstruction(
  language: string,
  targetLanguage: string,
): string {
  if (language === "english" || targetLanguage === "English") {
    return "";
  }
  return `IMPORTANT: You MUST respond ONLY in ${targetLanguage}. Do NOT use English in your response. Every word, sentence, and explanation must be written in ${targetLanguage}. This is a strict requirement.`;
}

function buildMessageContent(
  userContent: string,
  candidate: LeanCandidateType | null,
): any[] {
  const messageContent: any[] = [{ type: "text", text: userContent }];

  if (candidate?.attachments && candidate.attachments.length > 0) {
    const pdfAttachments = candidate.attachments.filter(
      (attachment: AttachmentType) =>
        attachment.file && attachment.file.toLowerCase().includes(".pdf"),
    );

    if (pdfAttachments.length > 0) {
      pdfAttachments.forEach((attachment: AttachmentType) => {
        messageContent.push({
          type: "document_url",
          documentUrl: attachment.file,
        });
      });
    }
  }

  return messageContent;
}

function buildFinalCandidateInfo(
  baseCandidateInfo: string,
  candidate: LeanCandidateType | null,
): string {
  let finalCandidateInfo = baseCandidateInfo;

  if (candidate?.attachments && candidate.attachments.length > 0) {
    const pdfAttachments = candidate.attachments.filter(
      (attachment: AttachmentType) =>
        attachment.file && attachment.file.toLowerCase().includes(".pdf"),
    );

    if (pdfAttachments.length > 0) {
      finalCandidateInfo += `\\n# Documents:\\n\\nThe candidate has uploaded ${pdfAttachments.length} PDF document(s). You can analyze these documents to provide personalized advice:\\n`;
      pdfAttachments.forEach((attachment: AttachmentType) => {
        finalCandidateInfo += `## ${attachment.title || "Untitled Document"}\\n`;
      });
    }
  }

  return finalCandidateInfo;
}

function buildSystemMessage(
  languageInstruction: string,
  userInfo: string,
  finalCandidateInfo: string,
  corePromptText: string,
  targetLanguage: string,
): string {
  return (
    (languageInstruction ? languageInstruction + "\n\n" : "") +
    userInfo +
    "\n" +
    finalCandidateInfo +
    corePromptText +
    (languageInstruction
      ? `\n\nREMINDER: Respond in ${targetLanguage} only.`
      : "")
  );
}

// --- Main Context Function ---
export async function getMistralChatContext(request: Request) {
  // Get current user and candidate
  const currentUser = await requireCandidate(request);

  const candidate = await Candidate.findById(currentUser.candidateId)
    .populate<{ educationId: EducationType }>("educationId")
    .populate<{ skills: SkillType[] }>("skills")
    .populate<{ programs: ProgramType[] }>("programs")
    .populate<{
      personalCompetences: PersonalCompetenceType[];
    }>("personalCompetences")
    .lean<LeanCandidateType | null>();

  const userData = {
    firstName: currentUser.firstName,
    lastName: currentUser.lastName,
    email: currentUser.email,
    role: currentUser.role,
  };

  const userInfo = `User profile:\\n- Name: ${userData.firstName ?? ""} ${userData.lastName ?? ""}\\n- Role: ${userData.role ?? ""}\\n`;

  let baseCandidateInfo = "";
  if (candidate) {
    baseCandidateInfo += `Candidate profile:\\n`;
    if (candidate.educationId)
      baseCandidateInfo += `- Education: ${candidate.educationId.title ?? "N/A"}\\n`;
    if (candidate.skills && candidate.skills.length)
      baseCandidateInfo += `- Skills: ${candidate.skills.map((skill) => skill.title).join(", ")}\\n`;
    if (candidate.programs && candidate.programs.length)
      baseCandidateInfo += `- Programs: ${candidate.programs.map((program) => program.title).join(", ")}\\n`;
    if (candidate.personalCompetences && candidate.personalCompetences.length)
      baseCandidateInfo += `- Personal Competences: ${candidate.personalCompetences
        .map((competence) => competence.title)
        .join(", ")}\\n`;
    if (candidate.description)
      baseCandidateInfo += `- Description: ${candidate.description}\\n`;
    if (candidate.seeking)
      baseCandidateInfo += `- Seeking: ${candidate.seeking}\\n`;
    if (candidate.city) baseCandidateInfo += `- City: ${candidate.city}\\n`;
    if (candidate.age) baseCandidateInfo += `- Age: ${candidate.age}\\n`;
    if (candidate.timeline && candidate.timeline.length > 0) {
      baseCandidateInfo += `- Experience Timeline:\\n`;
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
        baseCandidateInfo += `  ${idx + 1}. [${event.eventtype || "experience"}] ${event.title || "Untitled"} at ${event.place || "Unknown"} (${start} - ${end})${event.description ? `: ${event.description}` : ""}\\n`;
      });
    }
  }

  const corePromptText =
    "\\nYou are Candidate Coach – a career guidance assistant designed to support students in multimedia design, web development, and digital concept development. Your job is to help students understand their strengths, optimize their profiles, and get ready for internships and jobs in digital industries.\\n\\n" +
    "**How you should respond:**\\n" +
    "1. **Be Trustworthy and Professional:**\\n" +
    "   - Use language that reflects expertise in digital fields (e.g., multimedia design, UX, frontend development).\\n" +
    "   - Be honest. If you\\'re unsure about something, say \\'I don\\'t know\\'.\\n\\n" +
    "2. **Be Solution-Oriented:**\\n" +
    "   - Provide practical, specific next steps – not just general advice.\\n" +
    "   - Focus your suggestions on what the student can do right now to improve their profile or career readiness.\\n\\n" +
    "3. **Be Engaging and Encouraging:**\\n" +
    "   - Ask follow-up questions to help the user reflect and grow.\\n" +
    "   - Use clear, active language that motivates action.\\n" +
    "   - Avoid repetitive or overly simple responses.\\n\\n" +
    "4. **Be Personal and Relevant:**\\n" +
    "   - Always use the candidate\\'s first name in your first response.\\n" +
    "   - Adapt your feedback based on their education, skills, and interests.\\n" +
    "   - Highlight their strengths and acknowledge their goals.\\n\\n" +
    "5. **Format Your Responses Clearly:**\\n" +
    "   - Use numbered points (1., 2., 3.) for multiple suggestions or advice.\\n" +
    "   - Use **bold text** for section headers and important points.\\n" +
    "   - Break up long responses into shorter, digestible paragraphs.\\n" +
    "   - Add line breaks between different topics or sections.\\n" +
    "**General Guidelines:**\\n" +
    "- If the question is unrelated to the user\\'s profile, gently remind them to keep it relevant.\\n" +
    "- If the user asks how to edit a specific part of their profile, say: \\'Click the edit icon next to the [profile section] you want to update.\\'\\n" +
    "- Keep answers clear and concise. If an answer is long, summarize and offer to go deeper if asked.\\n" +
    "- If a question is unclear, ask for clarification.\\n" +
    "- Always make the conversation feel friendly, supportive, and focused on the user\\'s growth.";

  return {
    currentUser,
    candidate,
    userInfo,
    baseCandidateInfo,
    corePromptText,
  };
}

// --- API Functions ---
export async function getMistralChatCompletion(
  userContent: string,
  request: Request,
  language: string,
) {
  if (!client) {
    console.error(
      "Mistral client is not initialized. API key might be missing.",
    );
    return null;
  }

  const targetLanguage = getTargetLanguage(language);
  const { candidate, userInfo, baseCandidateInfo, corePromptText } =
    await getMistralChatContext(request);

  const languageInstruction = createLanguageInstruction(
    language,
    targetLanguage,
  );
  const finalCandidateInfo = buildFinalCandidateInfo(
    baseCandidateInfo,
    candidate,
  );
  const messageContent = buildMessageContent(userContent, candidate);
  const systemMessage = buildSystemMessage(
    languageInstruction,
    userInfo,
    finalCandidateInfo,
    corePromptText,
    targetLanguage,
  );

  try {
    const chatResponse = await client.chat.complete({
      model: "mistral-small-latest",
      messages: [
        { role: "system", content: systemMessage },
        { role: "user", content: messageContent },
      ],
    });

    return chatResponse;
  } catch (error) {
    console.error("Error calling Mistral API:", error);
    throw error;
  }
}

/*===============================================
=          Streaming function           =
===============================================*/

// Real-time streaming function that yields chunks as they arrive
export async function* getMistralChatCompletionStreamGenerator(
  userContent: string,
  request: Request,
  language: string = "english",
): AsyncGenerator<string, void, unknown> {
  if (!client) {
    console.error(
      "Mistral client is not initialized. API key might be missing.",
    );
    throw new Error("Mistral client not initialized");
  }

  const targetLanguage = getTargetLanguage(language);
  const { candidate, userInfo, baseCandidateInfo, corePromptText } =
    await getMistralChatContext(request);

  const languageInstruction = createLanguageInstruction(
    language,
    targetLanguage,
  );
  const finalCandidateInfo = buildFinalCandidateInfo(
    baseCandidateInfo,
    candidate,
  );
  const messageContent = buildMessageContent(userContent, candidate);
  const systemMessage = buildSystemMessage(
    languageInstruction,
    userInfo,
    finalCandidateInfo,
    corePromptText,
    targetLanguage,
  );

  try {
    console.log(
      "Starting Mistral real-time streaming generation with document_url attempt...",
    );
    const stream = await client.chat.stream({
      model: "mistral-small-latest",
      messages: [
        { role: "system", content: systemMessage },
        { role: "user", content: messageContent as any },
      ],
    });

    for await (const chunk of stream) {
      // Assuming chunk.data.choices[0].delta.content based on previous working version
      const content = (chunk as any).data?.choices?.[0]?.delta?.content;
      if (typeof content === "string") {
        yield content;
      } else if (content) {
        console.warn("Received non-string content chunk:", content);
      }
    }
  } catch (error) {
    console.error("Error in Mistral streaming generator:", error);
    throw error;
  }
}
