import { Form } from "react-router";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import ResetToken from "~/db/models/ResetToken";
import User from "~/db/models/User";
import type { Route } from "./+types/reset-password";

export async function loader({ params }: { params: { token: string } }) {
  const token = params.token as string;
  // Check if the token is valid and not expired
  let isValid = false;
  const resetToken = await ResetToken.findOne({
    token: token,
  });
  if (resetToken) {
    isValid = true;
  } else {
    isValid = false;
  }
  console.log("ukka token", token);
  return isValid;
}

export default function ResetPasswordPage({
  loaderData,
}: Route.ComponentProps) {
  const tokenIsValid = loaderData;
  console.log("tokenIsValid", tokenIsValid);

  return (
    <div className="mx-auto w-11/12 max-w-md pt-20">
      <h1 className="text-center text-2xl font-bold">Reset Password</h1>
      {/* Reset password form */}
      {tokenIsValid ? (
        <Form method="post">
          <label className="block">
            New Password
            <Input
              type="password"
              name="password"
              placeholder="New Password"
              className="w-full"
            />
          </label>
          <div className="mt-4 w-full">
            <Button type="submit" className="w-full">
              Reset Password
            </Button>
          </div>
        </Form>
      ) : (
        <p>Invalid or expired token</p>
      )}
    </div>
  );
}

export async function action({
  params,
  request,
}: {
  request: Request;
  params: { token: string };
}) {
  const formData = await request.formData();
  const password = formData.get("password") as string;
  const token = params.token as string;
  // Check if the token is valid and not expired
  const resetToken = await ResetToken.findOne({
    token: token,
  });
  if (resetToken) {
    const userToUpdate = await User.findOne({ _id: resetToken.userId });
    if (userToUpdate) {
      userToUpdate.password = password;
      await userToUpdate.save();
    }
  }
}
