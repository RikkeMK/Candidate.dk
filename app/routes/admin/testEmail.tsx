import { Form } from "react-router";
import { Button } from "~/components/ui/button";
import type { Route } from "./+types/admin";
import { sendEmail } from "~/services/email/email.server";

export default function TestEmail() {
  return (
    <main>
      <h1>SEND AN EMAIL :)</h1>
      <Form method="post">
        <input type="email" name="to" className="border" />
        <input type="text" name="title" className="border"></input>
        <input type="text" name="message" className="border"></input>
        <Button>Send</Button>
      </Form>
    </main>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();

  const toRaw = formData.get("to")?.toString();
  const to = [toRaw];
  const title = formData.get("title")?.toString();
  const message = formData.get("message");

  if (!title || !to) {
    return;
  }

  const messageComponent: React.ReactNode = <div>hello</div>;

  sendEmail({ to, title });

  console.log(to);
}
