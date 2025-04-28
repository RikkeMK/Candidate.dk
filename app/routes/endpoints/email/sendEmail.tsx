import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function loader() {
  const { data, error } = await resend.emails.send({
    from: "John Admin <contact@candidate.dk>",
    to: ["eaa24simi@students.eaaa.dk", "eaa24carp@students.eaaa.dk"],
    subject: "Test email fra candidate systemet",
    html: "<strong>dette er en email, håber jeg... med hilsner fra John Admin</strong>",
  });

  if (error) {
    return error;
  }

  return data;
}
