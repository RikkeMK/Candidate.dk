import { Outlet, redirect } from "react-router";
import type { Route } from "./+types/appLayout";
import { getUser } from "~/services/auth.server";
import User from "~/db/models/User";
import Footer from "~/components/Footer";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request);
  if (!user) {
    return;
  }

  const currentUser = await User.findById(user._id);
  if (!currentUser) {
    return;
  }

  if (!currentUser.onboarded && currentUser.role !== "admin") {
    return redirect("/onboarding/role");
  }

  return { user };
}

export default function AppLayout({ loaderData }: Route.ComponentProps) {
  const user = loaderData?.user;
  return (
    <>
      <Outlet />
      <Footer userData={user}></Footer>
    </>
  );
}
