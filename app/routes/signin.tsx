import { data, Form, Link, redirect } from "react-router";
import type { Route } from "./+types/signin";
import { authenticator } from "~/services/auth.server";
import { sessionStorage } from "~/services/session.server";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";

export default function Signin({ actionData }: Route.ComponentProps) {
  return (
    <div className="mx-auto w-11/12 max-w-md pt-20">
      <h1 className="text-center text-2xl font-bold">Log in</h1>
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
        <div className="mt-4 w-full">
          <Button type="submit" className="w-full">
            Log in
          </Button>
        </div>
      </Form>
      <p className="mt-4 text-center">
        Don't have an account?{" "}
        <Link to="/signup" className="text-blue-600">
          Sign up
        </Link>
      </p>
      <p className="mt-4 text-center">
        Forgot password?{" "}
        <Link to="/forgot-password" className="text-blue-600">
          Click here
        </Link>
      </p>

      {/* Social login buttons */}
      <div className="mt-8 flex items-center justify-center">
        <span className="font-semibold">Or log in with</span>
      </div>
      <Form method="post" action="/auth/linkedin" className="mt-4">
        <button
          className="flex w-full items-center justify-center rounded-lg border border-gray-300 p-3 hover:bg-gray-50"
          type="submit"
        >
          <span>Log in with LinkedIn</span>
        </button>
      </Form>
      <Form method="post" action="/auth/google" className="mt-4">
        <button
          className="flex w-full items-center justify-center rounded-lg border border-gray-300 p-3 hover:bg-gray-50"
          type="submit"
        >
          <span>Log in with Google</span>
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
    return redirect("/?signedIn=true", {
      headers: { "Set-Cookie": await sessionStorage.commitSession(session) },
    });
  } catch (error) {
    if (error instanceof Error) {
      return data({ error: error.message });
    }
  }
}
