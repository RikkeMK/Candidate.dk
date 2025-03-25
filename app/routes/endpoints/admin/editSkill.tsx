import Skill from "~/db/models/Skill";
import type { Route } from "../../admin/+types/skills";

export async function action({ request, params }: Route.ActionArgs) {
  // NEEDS AUTH CHECK
  console.log("AAAAAAAAAAAAAAAAAAA");
  const skillId = params.id;
  const formData = await request.formData();
  const newTitle = formData.get("newtitle");

  const response = await Skill.updateOne({ _id: skillId }, { title: newTitle });
}
