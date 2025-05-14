import { generateResponse } from "~/services/chat/generateResponse";
import type { Route } from "../admin/+types/recruiters";
import { requireRecruiter } from "~/services/auth.server";

export async function action({ request }: Route.ActionArgs) {
  requireRecruiter(request);
  const formData = await request.formData();
  const message = formData.get("message")?.toString();

  if (!message) {
    throw new Error("Message is required");
  }

  try {
    const response = await generateResponse({
      message,
    });

    console.log("Response from Mistral:", response);

    return {
      data: response,
    };
  } catch (error) {
    console.error("Error generating response:", error);
    return {
      status: 500,
      error: "Internal Server Error",
    };
  }
}
