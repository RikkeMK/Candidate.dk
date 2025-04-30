import { toast } from "sonner";
import { Form } from "react-router";
import { Button } from "~/components/ui/button";
import type { Route } from "./+types/testEmail";
import { sendEmail } from "~/services/email/email.server";
import { useEffect } from "react";

export default function TestEmail({ actionData }: Route.ComponentProps) {
  const uuid = crypto.randomUUID();
  useEffect(() => {
    if (actionData?.success) {
      toast.success(actionData.success);
    }
    if (actionData?.error) {
      toast.error(actionData.error, {
        duration: Infinity,
      });
    }
  }, [actionData]);
  return (
    <main>
      <h1>SEND AN EMAIL :)</h1>
      <Form method="post">
        <label htmlFor="to">To:</label>
        <input type="email" name="to" className="border" />
        <label htmlFor="title">Title:</label>
        <input type="text" name="title" className="border"></input>
        <label htmlFor="message">Message:</label>
        <input type="text" name="message" className="border"></input>
        <Button>Send</Button>
      </Form>
      <p>Random UUID: {uuid}</p>
    </main>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();

  const toRaw = formData.get("to")?.toString();
  const to = toRaw ? [toRaw] : [];
  const title = formData.get("title")?.toString();
  const message = formData.get("message")?.toString();

  if (!title || to.length === 0 || !message) {
    console.error("Missing required fields");
    return { error: "Missing required fields" };
  }

  const messageComponent: React.ReactNode = (
    <div>
      <p>{message}</p>
    </div>
  );

  try {
    await sendEmail({ to: to, title, bodyComponent: messageComponent });
    console.log("E-mail sent successfully to", to);
    return { success: `E-mail sent successfully to ${to}` };
  } catch (error) {
    if (error instanceof Error) {
      console.error("Failed to send email:", error);
      return { error: error.message };
    }
  }
}
