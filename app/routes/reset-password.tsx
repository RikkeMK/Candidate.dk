import { Form, Link } from "react-router";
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
  actionData,
}: Route.ComponentProps) {
  const tokenIsValid = loaderData;
  console.log("tokenIsValid", tokenIsValid);

  return (
    <div className="mx-auto w-11/12 max-w-md pt-20">
      <h1 className="text-center text-2xl font-bold">Reset Password</h1>
      {/* Reset password form */}
      {tokenIsValid || actionData ? (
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
          <label className="block">
            Confirm New Password
            <Input
              type="password"
              name="confirmpassword"
              placeholder="Confirm Password"
              className="w-full"
            />
          </label>
          {actionData?.error && (
            <p className="text-destructive text-sm">
              Error: {actionData.error}
            </p>
          )}
          <div className="mt-4 w-full">
            {actionData?.success ? (
              <p>
                Password has been successfully reset.{" "}
                <Link to="/signin" className="font-bold hover:underline">
                  Go to login page
                </Link>
              </p>
            ) : (
              <Button type="submit" className="w-full">
                Reset Password
              </Button>
            )}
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
  const confirmpassword = formData.get("confirmpassword") as string;
  if (password !== confirmpassword) {
    return { error: "Password fields do not match" };
  }
  if (!password) {
    return { error: "New password is required" };
  }
  const token = params.token as string;
  if (!token) {
    return { error: `Expired or Invalid reset token` };
  }
  // Check if the token is valid and not expired
  const resetToken = await ResetToken.findOne({
    token: token,
  });
  try {
    if (resetToken) {
      const userToUpdate = await User.findOne({ _id: resetToken.userId });
      if (userToUpdate) {
        userToUpdate.password = password;
        await userToUpdate.save();
        await ResetToken.deleteOne({ token: token });
        return {
          success: `password for user ${userToUpdate.firstName} ${userToUpdate.lastName} successfully updated`,
        };
      }
    } else {
      return { error: `Expired or Invalid reset token` };
    }
  } catch (error) {
    if (error instanceof Error) {
      console.log(error);
      return { error: error.message };
    }
  }
}
