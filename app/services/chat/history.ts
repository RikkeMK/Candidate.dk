import { buildConversationHistory } from "~/utils/ai/messageFormatters";
import type { ChatMessage } from "~/services/chat/types";

export function buildChatHistory(
  previousMessages: Array<{ type: "user" | "assistant"; text: string }>,
): ChatMessage[] {
  return buildConversationHistory(previousMessages).map((message) => ({
    type: message.role === "assistant" ? "assistant" : "user",
    text: message.content,
  }));
}
