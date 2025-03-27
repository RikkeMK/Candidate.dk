import User from "~/db/models/User";
import type { Route } from "../../admin/+types/candidates";

export async function action({ request, params }: Route.ActionArgs) {
  const userId = params.id;
  const response = await User.deleteOne({ _id: userId });
  return response;
}
