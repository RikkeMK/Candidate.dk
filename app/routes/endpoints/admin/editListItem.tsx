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

  // Validate input length against schema maxLength
  let maxLength = 0;
  let model;

  switch (listType) {
    case "skill": {
      model = Skill;
      break;
    }
    case "program": {
      model = Program;
      break;
    }
    case "prompt": {
      model = Prompt;
      break;
    }
    case "education": {
      model = Education;
      break;
    }
    case "competence": {
      model = PersonalCompetences;
      break;
    }
    case "language": {
      model = Language;
      break;
    }
  }

  // Get maxLength from the schema if it exists
  if (model && model.schema.path("title").options.maxlength) {
    maxLength = model.schema.path("title").options.maxlength[0];
  }

  // Validate input length if maxLength is defined in schema
  if (maxLength > 0 && newTitle.length > maxLength) {
    return {
      error: `Title cannot be longer than ${maxLength} characters`,
      status: 400,
    };
  }

  let response;
  // Proceed with update if validation passes
  switch (listType) {
    case "skill": {
      response = await Skill.updateOne({ _id: itemId }, { title: newTitle });
      break;
    }
    case "program": {
      response = await Program.updateOne({ _id: itemId }, { title: newTitle });
      break;
    }
    case "prompt": {
      response = await Prompt.updateOne({ _id: itemId }, { title: newTitle });
      break;
    }
    case "education": {
      response = await Education.updateOne(
        { _id: itemId },
        { title: newTitle },
      );
      break;
    }
    case "competence": {
      response = await PersonalCompetences.updateOne(
        { _id: itemId },
        { title: newTitle },
      );
      break;
    }
    case "language": {
      response = await Language.updateOne({ _id: itemId }, { title: newTitle });
      break;
    }
  }

  return response;
}
