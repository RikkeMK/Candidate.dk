export interface ChatMessage {
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  timestamp?: Date;
}

export interface ToolMessage extends ChatMessage {
  role: "tool";
  name: string;
  toolCallId: string;
}

export type Message = ChatMessage | ToolMessage;

export function formatUserMessage(content: string): ChatMessage {
  return {
    role: "user",
    content: sanitizeInput(content),
    timestamp: new Date(),
  };
}

export function formatSystemMessage(content: string): ChatMessage {
  return {
    role: "system",
    content: sanitizeInput(content),
    timestamp: new Date(),
  };
}

export function formatAssistantMessage(content: string): ChatMessage {
  return {
    role: "assistant",
    content: sanitizeInput(content),
    timestamp: new Date(),
  };
}

export function formatToolMessage(
  name: string,
  content: string,
  toolCallId: string,
): ToolMessage {
  return {
    role: "tool",
    name,
    content: sanitizeInput(content),
    toolCallId,
    timestamp: new Date(),
  };
}

export function sanitizeInput(input: string): string {
  if (typeof input !== "string") {
    return "";
  }

  // Trim only leading/trailing spaces and newlines, preserve tabs
  let sanitized = input.replace(/^[ \n]+|[ \n]+$/g, "");

  // Remove potentially harmful characters (basic sanitization)
  // Remove null bytes and other control characters except newlines and tabs
  sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

  // Limit length to prevent extremely long messages
  const maxLength = 10000;
  if (sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength) + "...";
  }

  return sanitized;
}

export function buildConversationHistory(
  previousMessages: Array<{ type: "user" | "assistant"; text: string }>,
): ChatMessage[] {
  return previousMessages.map((msg) => ({
    role: msg.type,
    content: sanitizeInput(msg.text),
    timestamp: new Date(),
  }));
}

/**
 * Maps internal formatted messages to Mistral API message shape
 * Removes timestamp field which is not part of Mistral's expected schema
 */
export function mapToMistralFormat(
  message: ChatMessage | ToolMessage,
): Record<string, unknown> {
  if (message.role === "tool") {
    const toolMsg = message as ToolMessage;
    return {
      role: toolMsg.role,
      content: toolMsg.content,
      name: toolMsg.name,
      toolCallId: toolMsg.toolCallId,
    };
  }

  return {
    role: message.role,
    content: message.content,
  };
}
