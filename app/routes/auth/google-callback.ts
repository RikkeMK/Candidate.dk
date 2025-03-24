import { redirect } from "react-router";
import { authenticator } from "~/services/auth.server";
import { sessionStorage } from "~/services/session.server";
import type { Route } from "./+types/google-callback";

// Handle the Google OAuth callback.
export async function loader({ request }: Route.LoaderArgs) {
  // Check if the authentication was successful. If not, redirect to the login page.
  const user = await authenticator.authenticate("google", request);
  if (!user) {
    return redirect("/signin");
  }

  // Get the session from the request cookie
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );

  // Store the authenticated user in the session
  session.set("user", user);

  // Redirect to the home page and set the session cookie
  return redirect("/", {
    headers: { "Set-Cookie": await sessionStorage.commitSession(session) },
  });
}
