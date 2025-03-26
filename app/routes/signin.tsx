import { data, Form, Link, redirect } from "react-router";
import type { Route } from "./+types/signin";
import { authenticator } from "~/services/auth.server";
import { sessionStorage } from "~/services/session.server";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";

export default function Signin({ actionData }: Route.ComponentProps) {
  return (
    <div className="w-11/12 mx-auto pt-20 max-w-md">
      <h1 className="text-2xl font-bold text-center">Sign In</h1>
      {/* Sign in form */}
      <Form method="post" className="flex flex-col space-y-4">
        <label className="block">
          Email
          <Input
            type="email"
            name="email"
            placeholder="Email"
            className="w-full"
          />
        </label>
        <label className="block">
          Password
          <Input
            type="password"
            name="password"
            placeholder="Password"
            className="w-full"
          />
        </label>

        {/* Show error message if there is one */}
        {actionData?.error ? (
          <div className="text-red-600">
            <p>{actionData?.error}</p>
          </div>
        ) : null}
        <div className="w-full mt-4">
          <Button type="submit" className="w-full">
            Sign In
          </Button>
        </div>
      </Form>
      <p className="text-center mt-4">
        Don't have an account?{" "}
        <Link to="/signup" className="text-blue-600">
          Sign up
        </Link>
      </p>

      {/* Social login buttons */}
      <div className="flex items-center justify-center mt-8">
        <span className="font-semibold">Or sign in with</span>
      </div>
      <Form method="post" action="/auth/linkedin" className="mt-4">
        <button
          className="w-full p-3 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50"
          type="submit"
        >
          <span>Sign up with LinkedIn</span>
        </button>
      </Form>
      <Form method="post" action="/auth/google" className="mt-4">
        <button
          className="w-full p-3 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50"
          type="submit"
        >
          <span>Sign up with Google</span>
        </button>
      </Form>
    </div>
  );
}

export async function action({ request }: Route.LoaderArgs) {
  try {
    const user = await authenticator.authenticate("form", request);
    if (!user) {
      return redirect("/signin");
    }

    const session = await sessionStorage.getSession(
      request.headers.get("cookie"),
    );
    session.set("user", user);
    return redirect("/", {
      headers: { "Set-Cookie": await sessionStorage.commitSession(session) },
    });
  } catch (error) {
    if (error instanceof Error) {
      return data({ error: error.message });
    }
  }
}
