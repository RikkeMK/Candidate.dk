export interface PromptTemplate {
  systemPrompt: string;
  context: string;
  userQuery: string;
}

export function buildSystemPrompt(role: string = "assistant"): string {
  return `You are a helpful ${role} for the Kandidatportalen platform.`;
}

export function combinePromptParts(template: PromptTemplate): string {
  return `
${template.systemPrompt}

${template.context}

User Question: ${template.userQuery}
`.trim();
}

export function truncateContext(
  context: string,
  maxLength: number = 4000,
): string {
  if (!context || maxLength <= 0) {
    return "";
  }
  if (context.length <= maxLength) {
    return context;
  }
  return context.slice(0, maxLength).trimEnd();
}
