import Skill from "~/db/models/Skill";
import type { Route } from "../../admin/+types/skills";
import Program from "~/db/models/Program";

export async function action({ request, params }: Route.ActionArgs) {
  // NEEDS AUTH CHECK
  const ID = params.id;

  const response = await Program.deleteOne({ _id: ID });
}
