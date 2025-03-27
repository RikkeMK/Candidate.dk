import Skill from "~/db/models/Skill";
import type { Route } from "../../admin/+types/skills";

export async function action({ request, params }: Route.ActionArgs) {
  // NEEDS AUTH CHECK
  const skillId = params.id;

  const response = await Skill.deleteOne({ _id: skillId });
}
