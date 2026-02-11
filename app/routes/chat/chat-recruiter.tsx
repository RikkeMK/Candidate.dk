import { requireRecruiter } from "~/services/auth.server";
import { parseChatForm } from "~/services/chat/chatForm.server";
import { getRecruiterChatReply } from "~/services/chat/roles/recruiter";

export async function action({ request }: { request: Request }) {
  await requireRecruiter(request);
  const formData = await request.formData();
  const { message, messagesHistory, filters } = parseChatForm(formData);

  if (!message) {
    return Response.json(
      { message: { error: "Message parameter is required" } },
      { status: 400 },
    );
  }

  const response = await getRecruiterChatReply({
    message,
    previousMessages: messagesHistory,
    filters,
    request,
  });

  return Response.json(response);
}
