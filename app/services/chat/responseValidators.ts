export interface AIResponse {
  content: string;
  isValid: boolean;
  error?: string;
}

export function isResponseEmpty(response?: string): boolean {
  return !response || response.trim().length === 0;
}

export function extractResponseContent(rawResponse: any): string {
  // Handle different response structures from AI APIs
  if (typeof rawResponse === "string") return rawResponse;

  const directContent = rawResponse?.content;
  if (typeof directContent === "string") {
    return directContent;
  } else if (directContent != null) {
    try {
      return JSON.stringify(directContent);
    } catch {
      return String(directContent);
    }
  }

  const messageContent = rawResponse?.message?.content;
  if (typeof messageContent === "string") {
    return messageContent;
  } else if (messageContent != null) {
    try {
      return JSON.stringify(messageContent);
    } catch {
      return String(messageContent);
    }
  }
  return "";
}
