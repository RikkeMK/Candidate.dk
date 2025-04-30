import { Form } from "react-router";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";

export default function ResetToken() {
  return (
    <div className="mx-auto w-11/12 max-w-md pt-20">
      <h1 className="text-center text-2xl font-bold">Reset Password</h1>
      {/* Reset password form */}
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
    </div>
  );
}
