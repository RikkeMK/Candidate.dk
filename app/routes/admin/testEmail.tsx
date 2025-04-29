import { Form } from "react-router";
import { Button } from "~/components/ui/button";
import type { Route } from "./+types/admin";
import { sendEmail } from "~/services/email/email.server";

export default function TestEmail() {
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
    return;
  }

  const messageComponent: React.ReactNode = (
    <div>
      <p>{message}</p>
    </div>
  );

  try {
    await sendEmail({ recepients: to, title, bodyComponent: messageComponent });
    console.log("Email sent successfully to", to);
  } catch (error) {
    console.error("Failed to send email:", error);
  }
}
