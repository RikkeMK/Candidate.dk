import { requireUser } from "~/services/auth.server";
import type { Route } from "./+types/onboardingLayout";
import { Outlet, redirect } from "react-router";
import User from "~/db/models/User";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request);

  const CurrentUser = await User.findById(user._id);
  if (!CurrentUser) {
    return redirect("/signin");
  }

  if (CurrentUser.onboarded) {
    return redirect("/");
  }
}

export default function OnboardingLayout() {
  return <Outlet />;
}
