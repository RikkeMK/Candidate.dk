import { generateResponse } from "~/services/chat/generateResponse";
import type { Route } from "../admin/+types/recruiters";
import { requireRecruiter } from "~/services/auth.server";

export async function action({ request }: Route.ActionArgs) {
  requireRecruiter(request);
  const formData = await request.formData();
  const message = formData.get("message")?.toString();
  const messagesHistory = formData.get("messagesHistory")?.toString();

  if (!message) {
    throw new Error("Message is required");
  }

  // Parse previous messages if provided
  let previousMessages: Array<{ type: "user" | "assistant"; text: string }> =
    [];
  if (messagesHistory) {
    try {
      previousMessages = JSON.parse(messagesHistory);
    } catch (error) {
      console.error("Error parsing messages history:", error);
      // Continue without previous messages if parsing fails
    }
  }

  try {
    const response = await generateResponse({
      message,
      previousMessages,
      request,
    });

    return response;
  } catch (error) {
    console.error("Error generating response:", error);
    return {
      status: 500,
      error: "Internal Server Error",
    };
  }
}
