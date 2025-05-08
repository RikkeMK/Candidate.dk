import { Form } from "react-router";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import User from "~/db/models/User";

import ResetToken from "~/db/models/ResetToken";
import { useEffect, useState } from "react";
import { PasswordReset } from "~/components/emailTemplates/passwordReset";
import { sendEmail } from "~/services/email/email.server";
import { LoaderCircle } from "lucide-react";
import type { Route } from "./+types/forgot-password";

export default function ForgotPassword({ actionData }: Route.ComponentProps) {
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (actionData?.success) {
      setSent(true);
      setPending(false);
    }
    if (actionData?.error) {
      setSent(false);
      setPending(false);
    }
  }, [actionData]);
  return (
    <main className="mx-auto max-w-md pt-20">
      <h1 className="text-center text-2xl font-bold">Forgot Password</h1>
      {/* Forgot password form */}
      {!sent ? (
        <Form
          method="post"
          onSubmit={() => {
            setPending(true);
          }}
        >
          <label className="block">
            Email
            <Input
              type="email"
              name="email"
              placeholder="Email"
              className="w-full"
            />
          </label>
          {actionData?.error && (
            <p className="text-destructive text-sm">{actionData.error}</p>
          )}

          <div className="mt-4 w-full">
            {pending && !actionData ? (
              <Button type="submit" className="w-full" disabled>
                <LoaderCircle className="animate-spin" />
                sending...
              </Button>
            ) : (
              <Button type="submit" className="w-full">
                Send Reset Link
              </Button>
            )}
          </div>
        </Form>
      ) : (
        <div>
          <p>
            Your password reset email has been sent. Check your email for a
            reset link
          </p>
        </div>
      )}
    </main>
  );
}

export async function action({ request }: { request: Request }) {
  const uuid = crypto.randomUUID();
  const email = (await request.formData()).get("email") as string;
  const user = await User.findOne({ email: email });
  const expire = new Date(Date.now() + 900 * 1000); // 15 minutes
  if (!user) {
    return { error: "User with that email does not exist" };
  }

  const resetToken = await ResetToken.create({
    userId: user._id,
    token: uuid,
    expireAt: expire,
  });

  try {
    await sendEmail({
      to: [user.email],
      title: "Password Reset",
      bodyComponent: PasswordReset({
        resetToken: uuid,
        firstName: user.firstName,
      }),
    });
    return { success: "Email sent" };
  } catch (error) {
    return { error: "Email sending failed" };
  }
}
