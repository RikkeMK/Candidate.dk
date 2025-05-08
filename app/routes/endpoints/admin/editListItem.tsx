import Skill from "~/db/models/Skill";
import Program from "~/db/models/Program";
import Prompt from "~/db/models/Prompt";
import Education from "~/db/models/Education";
import PersonalCompetences from "~/db/models/PersonalCompetences";
import Language from "~/db/models/Language";
import { requireAdmin } from "~/services/auth.server";
import type { Route } from "./+types/editListItem";

export async function action({ request, params }: Route.ActionArgs) {
  await requireAdmin(request);
  const listType = params.listType;
  const itemId = params.id;
  const formData = await request.formData();
  const newTitle = formData.get("newtitle") as string;
  try {
    // Map list types to their corresponding models
    const modelMap = {
      skill: Skill,
      program: Program,
      prompt: Prompt,
      education: Education,
      competence: PersonalCompetences,
      language: Language,
    };

    // Check if the list type is valid
    if (!listType || !(listType in modelMap)) {
      throw new Error(`Invalid list type: ${listType}`);
    }

    // Perform the update on the appropriate model
    const response = await modelMap[
      listType as keyof typeof modelMap
    ].updateOne({ _id: itemId }, { title: newTitle }, { runValidators: true });

    return response;
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message };
    }
  }
}
