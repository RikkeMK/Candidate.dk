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

interface ChatResponseResult {
  response?: string;
  error?: string;
}

function isRateLimitError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const errorWithStatus = error as {
    status?: number;
    statusCode?: number;
    response?: { status?: number };
    cause?: { status?: number; statusCode?: number };
  };

  return (
    errorWithStatus.status === 429 ||
    errorWithStatus.statusCode === 429 ||
    errorWithStatus.response?.status === 429 ||
    errorWithStatus.cause?.status === 429 ||
    errorWithStatus.cause?.statusCode === 429
  );
}

export async function getChatResponse(
  systemPrompt: string,
  chatHistory: ChatHistoryItem[] = [],
  userMessage: string,
  availableTools: any[] = [],
  toolHandlers: Record<string, ToolHandler> = {},
): Promise<ChatResponseResult> {
  try {
    const client = requireMistralClient();
    //   const model = "mistral-large-latest";
    const model = "mistral-small-latest";
    const temperature = 0.5;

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
      });

      messages.push(response.choices[0].message);
    }

    const content = extractResponseContent(response.choices?.[0].message ?? "");

    if (isResponseEmpty(content)) {
      throw new Error("Empty response from chat model");
    }

    return { response: content };
  } catch (error) {
    if (isRateLimitError(error)) {
      return {
        error:
          "The chat is currently busy due to high traffic. Please wait a moment and try again.",
      };
    }

    throw error;
  }
}
