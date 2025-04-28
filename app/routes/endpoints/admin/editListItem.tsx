import Skill from "~/db/models/Skill";
import type { Route } from "../../admin/+types/skills";
import Program from "~/db/models/Program";
import Prompt from "~/db/models/Prompt";
import Education from "~/db/models/Education";
import PersonalCompetences from "~/db/models/PersonalCompetences";
import Language from "~/db/models/Language";
import { requireAdmin } from "~/services/auth.server";

export async function action({ request, params }: Route.ActionArgs) {
  await requireAdmin(request);
  const listType = params.listType;
  const itemId = params.id;
  const formData = await request.formData();
  const newTitle = formData.get("newtitle") as string;
  try {
    let response;
    switch (listType) {
      case "skill": {
        response = await Skill.updateOne(
          { _id: itemId },
          { title: newTitle },
          { runValidators: true },
        );
        break;
      }
      case "program": {
        response = await Program.updateOne(
          { _id: itemId },
          { title: newTitle },
          {
            runValidators: true,
          },
        );
        break;
      }
      case "prompt": {
        response = await Prompt.updateOne(
          { _id: itemId },
          { title: newTitle },
          { runValidators: true },
        );
        break;
      }
      case "education": {
        response = await Education.updateOne(
          { _id: itemId },
          { title: newTitle },
          { runValidators: true },
        );
        break;
      }
      case "competence": {
        response = await PersonalCompetences.updateOne(
          { _id: itemId },
          { title: newTitle },
          { runValidators: true },
        );
        break;
      }
      case "language": {
        response = await Language.updateOne(
          { _id: itemId },
          { title: newTitle },
          { runValidators: true },
        );
        break;
      }
    }

    return response;
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message };
    }
  }
}
