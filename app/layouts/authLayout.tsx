import { Outlet, redirect } from "react-router";
import type { Route } from "./+types/authLayout";
import { getUser } from "~/services/auth.server";

export async function loader({ request }: Route.LoaderArgs) {
  // Check if the user is already logged in. If so, redirect to the home page
  const user = await getUser(request);
  if (user) {
    return redirect("/");
  }
}

export default function AuthLayout() {
  return (
    <>
      <Outlet />
    </>
  );
}
