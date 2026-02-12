import { Mistral } from "@mistralai/mistralai";
import { requireCandidate } from "~/services/auth.server";
import Candidate, {
  type CandidateType,
  type TimelineItemType,
  type AttachmentType,
} from "~/db/models/Candidate";
import { truncateContext } from "~/utils/ai/promptBuilders";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";
import type { Types } from "mongoose";
import { corePromptText } from "./system-prompt";

// --- Helper Types ---

/*===============================================
=          Lean Candidate type definition       =
===============================================*/

// Type for what Mongoose .lean() returns - a plain object version of CandidateType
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
  userId?: any; // We don't populate this in the handler
  educationId?: EducationType | null;
  skills?: SkillType[];
  programs?: ProgramType[];
  personalCompetences?: PersonalCompetenceType[];
  timeline?: TimelineItemType[];
  attachments?: AttachmentType[];
};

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

// New helper function to filter PDF attachments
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

type MessageContentItem =
  | { type: "text"; text: string }
  | { type: "document_url"; documentUrl: string };

type MessageContent = MessageContentItem[];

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
  corePromptText: string,
  targetLanguage: string,
): string {
  const context = truncateContext(
    `${userInfo}\n${finalCandidateInfo}${corePromptText}`.trim(),
  );

  return (
    (languageInstruction ? languageInstruction + "\n\n" : "") +
    context +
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

  /*===============================================
=         Gather Candidate Info           =
===============================================*/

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

  return {
    currentUser,
    candidate,
    userInfo,
    baseCandidateInfo,
    corePromptText,
  };
}

/*===============================================
=          Streaming function           =
===============================================*/

// Real-time streaming function that yields chunks as they arrive
export async function* getMistralChatCompletionStreamGenerator(
  userContent: string,
  request: Request,
  language: string = "english",
  messagesHistory: { type: string; text: string }[] = [],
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

    const mistralHistory = messagesHistory.map((msg) => ({
      role: msg.type === "user" ? "user" : "assistant",
      content: msg.text,
    }));

    const messages = [
      { role: "system", content: systemMessage },
      ...mistralHistory,
      { role: "user", content: messageContent as MessageContent },
    ];

    const stream = await client.chat.stream({
      model: "mistral-small-latest",
      messages,
    });

    for await (const chunk of stream) {
      const content = chunk.data?.choices?.[0]?.delta?.content;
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
