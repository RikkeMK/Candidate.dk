import { getUserFromSession } from "~/services/auth.server";
import type { Route } from "./+types/role";
import User from "~/db/models/User";
import { redirect } from "react-router";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUserFromSession(request);
  const userId = await User.findById(user._id);
  if (!userId) {
    return redirect("/signin");
  }
  if (userId.role === "recruiter") {
    return redirect("/onboarding/recruiter-info");
  } else if (userId.role === "candidate") {
    return redirect("/onboarding/candidate-info");
  } else {
    return;
  }
}

export default function Role() {
  return <div>Step 1</div>;
}
