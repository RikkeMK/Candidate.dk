import { Outlet, redirect } from "react-router";
import type { Route } from "./+types/appLayout";
import { getUser } from "~/services/auth.server";
import User from "~/db/models/User";
import Footer from "~/components/Footer";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await getUser(request);
  if (!session) {
    return;
  }

  const user = await User.findById(session._id);
  if (!user) {
    return;
  }

  if (!user.onboarded && user.role !== "admin") {
    return redirect("/onboarding/role");
  }
}

export default function AppLayout() {
  return (
    <>
      <Outlet />
      <Footer></Footer>
    </>
  );
}
