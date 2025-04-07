import { redirect } from "react-router";
import type { Route } from "../+types/root";
import { sessionStorage } from "~/services/session.server";

export async function loader({ request }: Route.ActionArgs) {
  console.log("aaaaaaaaaa");
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );

  return redirect("/", {
    headers: { "Set-Cookie": await sessionStorage.destroySession(session) },
  });
}
