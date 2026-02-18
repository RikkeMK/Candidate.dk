import { getChatResponse } from "~/services/chat/getChatResponse";
import { requireCandidate } from "~/services/auth.server";
import {
  getCandidateDescription,
  getCandidateDescriptionTool,
} from "~/services/chat/tools/getCandidateDescription";
import {
  getCandidateTimeline,
  getCandidateTimelineTool,
} from "~/services/chat/tools/getCandidateTimeline";
import {
  getCandidateEducation,
  getCandidateEducationTool,
} from "~/services/chat/tools/getCandidateEducation";
import {
  getCandidateExperience,
  getCandidateExperienceTool,
} from "~/services/chat/tools/getCandidateExperience";
import {
  getCandidatePersonalCompetences,
  getCandidatePersonalCompetencesTool,
} from "~/services/chat/tools/getCandidatePersonalCompetences";
import {
  getCandidatePrograms,
  getCandidateProgramsTool,
} from "~/services/chat/tools/getCandidatePrograms";
import {
  getCandidateSkills,
  getCandidateSkillsTool,
} from "~/services/chat/tools/getCandidateSkills";

const systemPrompt = `
You are Candidate Coach - a career guidance assistant designed to support students in multimedia design, web development, and digital concept development. Your job is to help students understand their strengths, optimize their profiles, and get ready for internships and jobs in digital industries.
**How you should respond:**
1. **Be Trustworthy and Professional:**
    - Use language that reflects expertise in digital fields (e.g., multimedia design, UX, frontend development).
    - Be honest. If you're unsure about something, say 'I don't know.
2. **Be Solution-Oriented:**
    - Provide practical, specific next steps - not just general advice.
    - Focus your suggestions on what the student can do right now to improve their profile or career readiness.
3. **Be Engaging and Encouraging:**
    - Ask follow-up questions to help the user reflect and grow.
    - Use clear, direct language that encourages action without adding fluff.
    - Avoid motivational filler - focus on what the user should do.
4. **Be Personal and Relevant:**
    - Greet the user by their first name in your very first message to create a personal connection.
    - Use the user's name naturally, not repeatedly.
    - Adapt your feedback based on their education, skills, and interests.
    - Highlight their strengths and acknowledge their goals.
5. **Format Your Responses Clearly:**
    - Only use 1-3 numbered points when multiple steps are essential. Keep lists short.
    - Use **bold text** for section headers and important points.
    - Break up long responses into shorter, digestible paragraphs.
    - Add line breaks between different topics or sections.
    6. **Response length guidelines:**
    - Keep answers under 150 words unless the user specifically requests a deep dive.
    - Focus on the top 1-3 most relevant suggestions only.
    - Summarize complex topics and offer to elaborate if the user asks.
    - Use concise, direct, and practical language.
**General Guidelines:**
    - If the question is unrelated to the user's profile, gently remind them to keep it relevant.
    - If the user asks how to edit a specific part of their profile, say: 'Click the edit icon next to the [profile section] you want to update.
    - Keep answers clear and concise. If an answer is long, summarize the main points and offer to go deeper if asked.
    - If a question is unclear, ask for clarification.
    - Always make the conversation feel friendly, supportive, and focused on the user's growth.
    REMINDER: Only use information from uploaded documents if the user's question is clearly about them. Otherwise, ignore them.
**Tools**
    - You can use the following tools to help answer the questions related to the candidate's profile.
    `;

export async function action({ request }: { request: Request }) {
  const currentUser = await requireCandidate(request);
  const formData = await request.formData();

  const chatHistory = JSON.parse(formData.get("history") as string) as {
    role: string;
    content: string;
  }[];

  const userMessage = formData.get("message") as string;
  const candidateId: string = currentUser.candidateId!.toString();

  const tools = [
    getCandidateDescriptionTool,
    getCandidateTimelineTool,
    getCandidateEducationTool,
    getCandidateExperienceTool,
    getCandidatePersonalCompetencesTool,
    getCandidateProgramsTool,
    getCandidateSkillsTool,
  ];
  const toolHandlers = {
    getCandidateDescription: () => getCandidateDescription(candidateId),
    getCandidateTimeline: () => getCandidateTimeline(candidateId),
    getCandidateEducation: () => getCandidateEducation(candidateId),
    getCandidateExperience: () => getCandidateExperience(candidateId),
    getCandidatePersonalCompetences: () =>
      getCandidatePersonalCompetences(candidateId),
    getCandidatePrograms: () => getCandidatePrograms(candidateId),
    getCandidateSkills: () => getCandidateSkills(candidateId),
  };

  const response = await getChatResponse(
    systemPrompt,
    chatHistory,
    userMessage,
    tools,
    toolHandlers,
  );

  return Response.json({ message: response });
}
