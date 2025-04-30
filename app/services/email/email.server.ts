import { Resend } from "resend";

export async function sendEmail({
  to,
  title,
  bodyComponent,
}: {
  to: string[];
  title: string;
  bodyComponent?: React.ReactNode;
}) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: "Candidate.dk <contact@candidate.dk>",
    to: to,
    subject: title,
    react: bodyComponent || "no body specified",
  });

  if (error) {
    throw error;
  }

  return data;
}
