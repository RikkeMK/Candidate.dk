import { generateResponse } from "~/services/chat/generateResponse";
import type { Route } from "../admin/+types/recruiters";
import { requireRecruiter } from "~/services/auth.server";

export async function action({ request }: Route.ActionArgs) {
  requireRecruiter(request);
  const formData = await request.formData();
  const message = formData.get("message")?.toString();
  const messagesHistory = formData.get("messagesHistory")?.toString();
  const filtersString = formData.get("filters")?.toString();

  if (!message) {
    throw new Error("Message is required");
  }

  // Parse the messages history from the form data
  const previousMessages = messagesHistory ? JSON.parse(messagesHistory) : [];
  const filters = filtersString
    ? JSON.parse(filtersString)
    : { seekingJob: [], education: [] };

  try {
    const response = await generateResponse({
      message,
      previousMessages,
      filters,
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
