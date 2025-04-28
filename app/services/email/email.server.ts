import { Resend } from "resend";

export async function sendEmail({
  recepients,
  title,
  bodyComponent,
}: {
  recepients: string[];
  title: string;
  bodyComponent?: React.ReactNode;
}) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: "John Admin <contact@candidate.dk>",
    to: recepients,
    subject: title,
    react: bodyComponent || "no body specified",
  });

  if (error) {
    throw error;
  }

  return data;
}
