// app/utils/ai/responseValidators.ts
export interface AIResponse {
  content: string;
  isValid: boolean;
  error?: string;
}

export function isResponseEmpty(response: string): boolean {
  return !response || response.trim().length === 0;
}

export function extractResponseContent(rawResponse: any): string {
  // Handle different response structures from AI APIs
  if (typeof rawResponse === "string") return rawResponse;
  if (rawResponse?.content) return rawResponse.content;
  if (rawResponse?.message?.content) return rawResponse.message.content;
  return "";
}
