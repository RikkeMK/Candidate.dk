import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function loader() {
  const { data, error } = await resend.emails.send({
    from: "John Admin <john@test.com>",
    to: ["eaaa24simi@students.eaaa.dk"],
    subject: "Hello world",
    html: "<strong>It works!</strong>",
  });

  if (error) {
    return error;
  }

  return data;
}
