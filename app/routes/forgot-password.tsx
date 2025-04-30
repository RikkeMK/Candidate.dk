import { Form } from "react-router";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import User from "~/db/models/User";

import ResetToken from "~/db/models/ResetToken";

export default function ForgotPassword() {
  return (
    <div className="mx-auto w-11/12 max-w-md pt-20">
      <h1 className="text-center text-2xl font-bold">Forgot Password</h1>
      {/* Forgot password form */}

      <Form method="post">
        <label className="block">
          Email
          <Input
            type="email"
            name="email"
            placeholder="Email"
            className="w-full"
          />
        </label>
        <div className="mt-4 w-full">
          <Button type="submit" className="w-full">
            Send Reset Link
          </Button>
        </div>
      </Form>
    </div>
  );
}

export async function action({ request }: { request: Request }) {
  const uuid = crypto.randomUUID();
  const email = (await request.formData()).get("email") as string;
  const user = await User.findOne({ email: email });
  const expire = new Date(Date.now() + 20 * 1000); // 2 minutes
  if (!user) {
    throw new Error("User not found");
  }

  const resetToken = await ResetToken.create({
    userId: user._id,
    token: uuid,
    expireAt: expire,
  });
  console.log(user);
  console.log(uuid);
}
