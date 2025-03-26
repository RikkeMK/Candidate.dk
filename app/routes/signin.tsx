import { data, Form, redirect } from "react-router";
import type { Route } from "./+types/signin";
import { authenticator } from "~/services/auth.server";
import { sessionStorage } from "~/services/session.server";

export default function Signin() {
  return (
    <>
      <Form method="post">
        <div className="w-full">
          <label className="block">Email</label>
          <input
            type="email"
            name="email"
            placeholder="Email"
            className="w-full"
          />
        </div>
        <div className="w-full mt-4">
          <label className="block">Password</label>
          <input
            type="password"
            name="password"
            placeholder="Password"
            className="w-full"
          />
        </div>
        <div className="w-full mt-4">
          <button type="submit" className="w-full">
            Sign In
          </button>
        </div>
      </Form>
      <Form method="post" action="/auth/linkedin" className="mt-4 w-full">
        <div className="w-full">
          <button className="">Sign In with Linkedin</button>
        </div>
      </Form>
      <Form method="post" action="/auth/google" className="mt-4 w-full">
        <div className="w-full">
          <button className="">Sign In with Google</button>
        </div>
      </Form>
    </>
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
