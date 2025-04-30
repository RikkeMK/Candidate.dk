import { Form } from "react-router";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";

export default function ForgotPassword() {
  return (
    <div className="mx-auto w-11/12 max-w-md pt-20">
      <h1 className="text-center text-2xl font-bold">Forgot Password</h1>
      {/* Forgot password form */}

      <Form>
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
