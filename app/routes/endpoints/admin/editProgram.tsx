import type { Route } from "../../admin/+types/skills";
import Program from "~/db/models/Program";

export async function action({ request, params }: Route.ActionArgs) {
  // NEEDS AUTH CHECK
  const ID = params.id;
  const formData = await request.formData();
  const newTitle = formData.get("newtitle");

  const response = await Program.updateOne({ _id: ID }, { title: newTitle });
}
