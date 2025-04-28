import { Resend } from "resend";

async function sendEmail({
  title,
  bodyComponent,
  recepients,
}: {
  title: string;
  bodyComponent: React.ReactNode;
  recepients: string[];
}) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: "John Admin <contact@candidate.dk>",
    to: recepients,
    subject: title,
    react: bodyComponent,
  });

  if (error) {
    throw error;
  }

  return data;
}
