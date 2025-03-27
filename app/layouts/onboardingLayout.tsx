import { getUserFromSession } from "~/services/auth.server";
import type { Route } from "./+types/onboardingLayout";
import { Outlet, redirect } from "react-router";
import User from "~/db/models/User";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await getUserFromSession(request);
  if (!session) {
    return redirect("/signin");
  }

  const user = await User.findById(session._id);
  if (!user) {
    return redirect("/signin");
  }

  if (user.onboarded) {
    return redirect("/");
  }
}

export default function OnboardingLayout() {
  return <Outlet />;
}
