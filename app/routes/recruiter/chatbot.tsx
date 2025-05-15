import { requireCandidate } from "~/services/auth.server";
import { useState } from "react";
import ChatBox from "~/components/recruiter/ChatBot";
import type { Route } from "./+types/chatbot";
import { Form } from "react-router";

export async function loader({ request }: Route.LoaderArgs) {
  await requireCandidate(request);
}

export default function ChatRoute() {
  const [value, setValue] = useState("");

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <Form method="post" action="/chatbot" className="w-full">
        <ChatBox
          value={value}
          onChange={e => setValue(e.target.value)}
        />
      </Form>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  console.log("Form Data:", formData);
  const message = formData.get("message");
}