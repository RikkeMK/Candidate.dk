export type ChatRole = "candidate" | "recruiter";

export type ChatMessage = {
  type: "user" | "assistant";
  text: string;
};

export type RecruiterFilters = {
  seekingJob: string[];
  education: string[];
};

export type ChatReply = {
  message: { response?: string; error?: string };
  similarCandidates?: unknown[];
};

export type StreamChunk = {
  content?: string;
  finishReason?: string | null;
};
