import Skill from "~/db/models/Skill";
import type { Route } from "../../admin/+types/skills";
import Program from "~/db/models/Program";
import Prompt from "~/db/models/Prompt";
import Education from "~/db/models/Education";
import PersonalCompetences from "~/db/models/PersonalCompetences";
import Language from "~/db/models/Language";
import { verifyAdmin } from "~/services/auth.server";

export async function action({ request, params }: Route.ActionArgs) {
  await verifyAdmin(request);
  const listType = params.listType;
  const itemId = params.id;
  let response;

  switch (listType) {
    case "skill": {
      response = await Skill.deleteOne({ _id: itemId });
      break;
    }
    case "program": {
      response = await Program.deleteOne({ _id: itemId });
      break;
    }
    case "prompt": {
      response = await Prompt.deleteOne({ _id: itemId });
      break;
    }
    case "education": {
      response = await Education.deleteOne({ _id: itemId });
      break;
    }
    case "competence": {
      response = await PersonalCompetences.deleteOne({ _id: itemId });
      break;
    }
    case "language": {
      response = await Language.deleteOne({ _id: itemId });
      break;
    }
  }
  return response;
}
