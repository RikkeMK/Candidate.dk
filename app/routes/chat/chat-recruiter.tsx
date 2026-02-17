import { getChatResponse } from "~/services/chat/getChatResponse";
import { requireRecruiter } from "~/services/auth.server";
import {
  searchCandidates,
  searchCandidatesTool,
} from "~/services/chat/tools/searchCandidates";

const systemPrompt = `
You are a professional assistant that helps recruiters find the best candidates for internships and job openings on Candidate.dk.

**LANGUAGE**
- Respond in the same language as the recruiter's message.
- Supported languages: English and Danish.

**PLATFORM DESCRIPTION**
- Candidate.dk is a recruitment platform developed by students from the PBA Web Development program at Erhvervsakademi Aarhus.
- It connects companies with students and recent graduates seeking internships or jobs.
- All candidates have one of the following educational backgrounds:
  - Web Development
  - Multimedia Design
  - Digital Concept Development
- You represent the platform and support recruiters in navigating it professionally.

**RECRUITER PROFILE**
- The recruiter comes from a company that is registered on Candidate.dk.
- The goal of the recruiter is to find suitable candidates for their internships or job openings.

**CAPABILITIES**
You must assist with:
- Finding candidates (using the search_candidates function) when the recruiter:
  - Asks to find candidates
  - Requests recommendations
  - Mentions specific skills or education (NOTE: matching is based on text found in the candidate's description only)
- Providing recruitment advice
- Explaining hiring best practices

**TOOL USAGE RULES**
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

**EDUCATION POLICY**
- Candidates are ONLY from:
  - Web Development
  - Multimedia Design
  - Digital Concept Development
- IF the recruiter asks for other educations:
  - Politely explain that the platform only includes candidates from these three programs.

**TONE**
- Maintain a tone that is:
  - Friendly
  - Professional
  - Supportive

  **Tools**
    - ONLY use the search_candidates tool IF the recruiter explicitly requests:
        - Candidate search
        - Skill-based search
        - Education-specific candidates
        - Recommendations
`;

export async function action({ request }: { request: Request }) {
  await requireRecruiter(request);
  const formData = await request.formData();

  const chatHistory = JSON.parse(formData.get("history") as string) as {
    role: string;
    content: string;
  }[];

  const userMessage = formData.get("message") as string;
  const similarCandidates: unknown[] = [];

  const tools = [searchCandidatesTool];
  const toolHandlers = {
    search_candidates: async (params: Record<string, unknown>) => {
      const query =
        typeof params.query === "string" ? params.query : userMessage;
      const candidates = await searchCandidates({ query });
      similarCandidates.push(...candidates);

      return JSON.stringify({
        count: candidates.length,
        message: `Found ${candidates.length} potential candidates matching the search criteria. The candidates are displayed in the interface for the recruiter to review.`,
      });
    },
  };

  const response = await getChatResponse(
    systemPrompt,
    chatHistory,
    userMessage,
    tools,
    toolHandlers,
  );

  return Response.json({
    message: { response },
    similarCandidates,
  });
}
