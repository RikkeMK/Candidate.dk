import User from "~/db/models/User";
import type { Route } from "../../admin/+types/candidates";
import { verifyAdmin } from "~/services/auth.server";

export async function action({ request, params }: Route.ActionArgs) {
  await verifyAdmin(request);
  const userId = params.id;
  const response = await User.deleteOne({ _id: userId });
  return response;
}
