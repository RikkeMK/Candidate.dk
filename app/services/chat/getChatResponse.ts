import { requireMistralClient } from "~/services/chat/client";
import {
  extractResponseContent,
  isResponseEmpty,
} from "~/services/chat/responseValidators";

interface ChatHistoryItem {
  role: string;
  content: string;
}

type ToolHandler = (params: Record<string, unknown>) => Promise<string>;

export async function getChatResponse(
  systemPrompt: string,
  chatHistory: ChatHistoryItem[] = [],
  userMessage: string,
  availableTools: any[] = [],
  toolHandlers: Record<string, ToolHandler> = {},
) {
  const client = requireMistralClient();
  const model = "mistral-small-latest";
  const temperature = 0.1;
  const topP = 0.9;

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

  const tools = availableTools;

  const messages: any[] = [system, ...history, message];

  let response = await client.chat.complete({
    model: model,
    messages: messages,
    tools: tools,
    toolChoice: "any",
    temperature: temperature,
    topP: topP,
  });

  messages.push(response.choices[0].message);

  while (response.choices[0].message.toolCalls) {
    if (response.choices[0].message.content) {
      console.log("Assistant:", response.choices[0].message.content);
    }

    for (const toolCall of response.choices[0].message.toolCalls) {
      const functionName = toolCall.function.name;
      const functionParams =
        typeof toolCall.function.arguments === "string"
          ? JSON.parse(toolCall.function.arguments)
          : toolCall.function.arguments;
      const toolHandler = toolHandlers[functionName];

      if (!toolHandler) {
        throw new Error(`No handler registered for tool: ${functionName}`);
      }

      const functionResult = await toolHandler(functionParams);

      console.log(
        `Tool ${toolCall.id}:`,
        `${functionName}(${JSON.stringify(functionParams)}) -> ${functionResult}`,
      );

      messages.push({
        role: "tool",
        name: functionName,
        content: functionResult,
        toolCallId: toolCall.id,
      });
    }

    response = await client.chat.complete({
      model: model,
      messages: messages,
      tools: tools,
      temperature: temperature,
      topP: topP,
    });

    messages.push(response.choices[0].message);
  }

  const content = extractResponseContent(response.choices?.[0].message ?? "");

  if (isResponseEmpty(content)) {
    throw new Error("Empty response from chat model");
  }

  return content;
}
