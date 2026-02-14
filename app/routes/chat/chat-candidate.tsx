import { buildCandidateMessages } from "~/services/chat/roles/candidate";
import { parseChatForm } from "~/services/chat/chatForm.server";
import { requireMistralClient } from "~/services/chat/client";
import {
  extractResponseContent,
  isResponseEmpty,
} from "~/utils/ai/responseValidators";

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const { message, messagesHistory, language } = parseChatForm(formData);

  if (!message) {
    return Response.json(
      { message: { error: "Message parameter is required" } },
      { status: 400 },
    );
  }

  try {
    const mistralClient = requireMistralClient();
    const messages = await buildCandidateMessages(
      request,
      message,
      language,
      messagesHistory,
    );
    const response = await mistralClient.chat.complete({
      model: "mistral-small-latest",
      messages,
    });
    const content = extractResponseContent(response.choices?.[0].message ?? "");
    if (isResponseEmpty(content)) {
      return Response.json({
        message: {
          error: "We couldn't generate a response right now. Please try again.",
        },
      });
    }

    return Response.json({ message: { response: content } });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Mistral client not initialized"
    ) {
      return Response.json(
        { message: { error: error.message } },
        { status: 500 },
      );
    }

    console.error("Failed to generate candidate response:", error);
    return Response.json(
      { message: { error: "Failed to generate response" } },
      { status: 500 },
    );
  }
}
