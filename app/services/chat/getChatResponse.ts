import { requireMistralClient } from "~/services/chat/client";

interface ChatHistoryItem {
  role: string;
  content: string;
}

interface requestPayload {
  model: string;
  messages: any[];
  tools: any[];
  toolChoice: string;
}

export async function getChatResponse(
  systemPrompt: string,
  chatHistory: ChatHistoryItem[] = [],
  userMessage: string,
  tools: any[] = [],
) {
  const client = requireMistralClient();

  const system = {
    role: "system",
    content: systemPrompt,
  };

  const history = chatHistory.map((item) => ({
    role: item.role,
    content: item.content,
  }));

  const message = {
    role: "user",
    content: userMessage,
  };

  const messages: any[] = [system, ...history, message];

  const availableTools: any[] = tools;

  const requestPayload: requestPayload = {
    model: "mistral-small-latest",
    messages,
    tools: availableTools,
    toolChoice: "auto",
  };

  //   const response = await client.chat.complete(requestPayload);
  console.log(requestPayload);
  return requestPayload;
}
