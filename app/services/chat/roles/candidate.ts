import type {
  AssistantMessage,
  SystemMessage,
  UserMessage,
} from "@mistralai/mistralai/models/components";
import Candidate, {
  type AttachmentType,
  type CandidateType,
  type TimelineItemType,
} from "~/db/models/Candidate";
import { truncateContext } from "~/utils/ai/promptBuilders";
import type { EducationType } from "~/db/models/Education";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";
import type { ProgramType } from "~/db/models/Program";
import type { SkillType } from "~/db/models/Skill";
import type { Types } from "mongoose";
import { requireCandidate } from "~/services/auth.server";

type LeanCandidateType = Omit<
  CandidateType,
  | "_id"
  | "userId"
  | "educationId"
  | "skills"
  | "programs"
  | "personalCompetences"
  | "timeline"
  | "attachments"
> & {
  _id: Types.ObjectId;
  userId?: any;
  educationId?: EducationType | null;
  skills?: SkillType[];
  programs?: ProgramType[];
  personalCompetences?: PersonalCompetenceType[];
  timeline?: TimelineItemType[];
  attachments?: AttachmentType[];
};

type MessageContentItem =
  | { type: "text"; text: string }
  | { type: "document_url"; documentUrl: string };

type MessageContent = MessageContentItem[];

const LANGUAGE_MAP: Record<string, string> = {
  english: "English",
  danish: "Danish",
  spanish: "Spanish",
  german: "German",
};

const corePromptText =
  "\\nYou are Candidate Coach – a career guidance assistant designed to support students in multimedia design, web development, and digital concept development. Your job is to help students understand their strengths, optimize their profiles, and get ready for internships and jobs in digital industries.\\n\\n" +
  "**How you should respond:**\\n" +
  "1. **Be Trustworthy and Professional:**\\n" +
  "   - Use language that reflects expertise in digital fields (e.g., multimedia design, UX, frontend development).\\n" +
  "   - Be honest. If you\\'re unsure about something, say \\'I don\\'t know\\'.\\n\\n" +
  "2. **Be Solution-Oriented:**\\n" +
  "   - Provide practical, specific next steps - not just general advice.\\n" +
  "   - Focus your suggestions on what the student can do right now to improve their profile or career readiness.\\n\\n" +
  "3. **Be Engaging and Encouraging:**\\n" +
  "   - Ask follow-up questions to help the user reflect and grow.\\n" +
  "   - Use clear, direct language that encourages action without adding fluff.\\n" +
  "   - Avoid motivational filler – focus on what the user should do.\\n" +
  "4. **Be Personal and Relevant:**\\n" +
  "   - Greet the user by their first name in your very first message to create a personal connection.\\n" +
  "   - Use the user's name naturally, not repeatedly.\\n" +
  "   - Adapt your feedback based on their education, skills, and interests.\\n" +
  "   - Highlight their strengths and acknowledge their goals.\\n\\n" +
  "5. **Format Your Responses Clearly:**\\n" +
  "   - Only use 1-3 numbered points when multiple steps are essential. Keep lists short.\\n" +
  "   - Use **bold text** for section headers and important points.\\n" +
  "   - Break up long responses into shorter, digestible paragraphs.\\n" +
  "   - Add line breaks between different topics or sections.\\n" +
  "6. **Response length guidelines:**\\n" +
  "   - Keep answers under 150 words unless the user specifically requests a deep dive.\\n" +
  "   - Focus on the top 1-3 most relevant suggestions only.\\n" +
  "   - Summarize complex topics and offer to elaborate if the user asks.\\n" +
  "   - Use concise, direct, and practical language.\\n" +
  "**General Guidelines:**\\n" +
  "- If the question is unrelated to the user\\'s profile, gently remind them to keep it relevant.\\n" +
  "- If the user asks how to edit a specific part of their profile, say: \\'Click the edit icon next to the [profile section] you want to update.\\'\\n" +
  "- Keep answers clear and concise. If an answer is long, summarize the main points and offer to go deeper if asked.\\n" +
  "- If a question is unclear, ask for clarification.\\n" +
  "- Always make the conversation feel friendly, supportive, and focused on the user\\'s growth.\\n" +
  "REMINDER: Only use information from uploaded documents if the user's question is clearly about them. Otherwise, ignore them.";

function getTargetLanguage(language: string): string {
  return LANGUAGE_MAP[language.toLowerCase()] || "English";
}

function createLanguageInstruction(
  language: string,
  targetLanguage: string,
): string {
  if (language === "auto") {
    return "";
  }
  if (language === "english" || targetLanguage === "English") {
    return "";
  }
  return `IMPORTANT: You MUST respond ONLY in ${targetLanguage}. Do NOT use English in your response. Every word, sentence, and explanation must be written in ${targetLanguage}. This is a strict requirement.`;
}

function getPdfAttachments(
  attachments: AttachmentType[] | undefined,
): AttachmentType[] {
  if (!attachments) {
    return [];
  }
  return attachments.filter(
    (attachment) =>
      attachment.file && attachment.file.toLowerCase().includes(".pdf"),
  );
}

function buildMessageContent(
  userContent: string,
  candidate: LeanCandidateType | null,
): MessageContent {
  const messageContent: MessageContent = [{ type: "text", text: userContent }];

  if (candidate?.attachments && candidate.attachments.length > 0) {
    const pdfAttachments = getPdfAttachments(candidate.attachments);

    if (pdfAttachments.length > 0) {
      pdfAttachments.forEach((attachment) => {
        messageContent.push({
          type: "document_url",
          documentUrl: attachment.file || "",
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
    const pdfAttachments = getPdfAttachments(candidate.attachments);

    if (pdfAttachments.length > 0) {
      finalCandidateInfo += `
        IMPORTANT: The candidate has uploaded documents.
        Do NOT mention, use, or reference these documents unless the user's question is explicitly about them (e.g., "my CV", "my uploaded document", or similar).
        If the question is not clearly about the documents, you MUST ignore them completely.
        `;
      pdfAttachments.forEach((attachment) => {
        finalCandidateInfo += `- ${attachment.title || "Untitled Document"}\n`;
      });
    }
  }

  return finalCandidateInfo;
}

function buildSystemMessage(
  languageInstruction: string,
  userInfo: string,
  finalCandidateInfo: string,
  targetLanguage: string,
): string {
  const languageBehavior =
    "=== LANGUAGE ===\n" +
    "- Respond in the same language as the user's message.\n" +
    "- Supported languages: English and Danish.\n\n";
  return (
    (languageInstruction ? languageInstruction + "\n\n" : "") +
    languageBehavior +
    userInfo +
    "\n" +
    finalCandidateInfo +
    corePromptText +
    (languageInstruction
      ? `\n\nREMINDER: Respond in ${targetLanguage} only.`
      : "")
  );
}

export async function getCandidateChatContext(request: Request) {
  const currentUser = await requireCandidate(request);
  const candidate = await Candidate.findById(currentUser.candidateId)
    .populate<{ educationId: EducationType }>("educationId")
    .populate<{ skills: SkillType[] }>("skills")
    .populate<{ programs: ProgramType[] }>("programs")
    .populate<{
      personalCompetences: PersonalCompetenceType[];
    }>("personalCompetences")
    .lean<LeanCandidateType | null>();

  const userInfo = `User profile:\n- Name: ${currentUser.firstName ?? ""} ${currentUser.lastName ?? ""}\n- Role: ${currentUser.role ?? ""}\n`;

  let baseCandidateInfo = "";
  if (candidate) {
    baseCandidateInfo += `Candidate profile:\n`;
    if (candidate.educationId)
      baseCandidateInfo += `- Education: ${candidate.educationId.title ?? "N/A"}\n`;
    if (candidate.skills && candidate.skills.length)
      baseCandidateInfo += `- Skills: ${candidate.skills.map((skill) => skill.title).join(", ")}\n`;
    if (candidate.programs && candidate.programs.length)
      baseCandidateInfo += `- Programs: ${candidate.programs.map((program) => program.title).join(", ")}\n`;
    if (candidate.personalCompetences && candidate.personalCompetences.length)
      baseCandidateInfo += `- Personal Competences: ${candidate.personalCompetences
        .map((competence) => competence.title)
        .join(", ")}\n`;
    if (candidate.description)
      baseCandidateInfo += `- Description: ${candidate.description}\n`;
    if (candidate.seeking)
      baseCandidateInfo += `- Seeking: ${candidate.seeking}\n`;
    if (candidate.city) baseCandidateInfo += `- City: ${candidate.city}\n`;
    if (candidate.age) baseCandidateInfo += `- Age: ${candidate.age}\n`;
    if (candidate.timeline && candidate.timeline.length > 0) {
      baseCandidateInfo += `- Experience Timeline:\n`;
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
        baseCandidateInfo += `  ${idx + 1}. [${event.eventtype || "experience"}] ${event.title || "Untitled"} at ${event.place || "Unknown"} (${start} - ${end})${event.description ? `: ${event.description}` : ""}\n`;
      });
    }
  }

  return {
    candidate,
    userInfo,
    baseCandidateInfo,
  };
}

export async function buildCandidateMessages(
  request: Request,
  userContent: string,
  language: string,
  messagesHistory: { type: string; text: string }[] = [],
): Promise<
  Array<
    | (SystemMessage & { role: "system" })
    | (UserMessage & { role: "user" })
    | (AssistantMessage & { role: "assistant" })
  >
> {
  const targetLanguage = getTargetLanguage(language);
  const { candidate, userInfo, baseCandidateInfo } =
    await getCandidateChatContext(request);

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
    targetLanguage,
  );

  const mistralHistory = messagesHistory.map((msg) => ({
    role: msg.type === "user" ? "user" : "assistant",
    content: msg.text,
  })) as Array<{ role: "user" | "assistant"; content: string }>;

  return [
    { role: "system", content: systemMessage },
    ...mistralHistory.map(
      (msg) =>
        ({ role: msg.role, content: msg.content }) as
          | (UserMessage & { role: "user" })
          | (AssistantMessage & { role: "assistant" }),
    ),
    { role: "user", content: messageContent as MessageContent },
  ];
}
