interface ChatFilters {
  seekingJob: string[];
  education: string[];
}

interface ChatHistoryMessage {
  type: "user" | "assistant";
  text: string;
}

interface ParsedChatForm {
  message: string;
  messagesHistory: ChatHistoryMessage[];
  filters: ChatFilters;
  language: string;
}

function safeJsonParse<T>(raw: FormDataEntryValue | null, fallback: T): T {
  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw.toString()) as T;
  } catch {
    return fallback;
  }
}

export function parseChatForm(formData: FormData): ParsedChatForm {
  const messageValue = formData.get("message");
  const languageValue = formData.get("language");

  return {
    message: messageValue ? messageValue.toString() : "",
    messagesHistory: safeJsonParse<ChatHistoryMessage[]>(
      formData.get("messagesHistory"),
      [],
    ),
    filters: safeJsonParse<ChatFilters>(formData.get("filters"), {
      seekingJob: [],
      education: [],
    }),
    language: languageValue ? languageValue.toString() : "auto",
  };
}
