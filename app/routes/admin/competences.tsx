import type { Route } from "./+types/skills";
import AdminItemList from "~/components/AdminItemList";
import AdminItemListAddButton from "~/components/AdminItemListAddForm";
import PersonalCompetences from "~/db/models/PersonalCompetences";

import type { MetaArgs } from "react-router";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Competences" },
    { name: "description", content: "Competences Dashboard Page" },
  ];
}

export async function loader() {
  const competences = await PersonalCompetences.find().lean();
  console.log(competences);
  return competences;
}

export default function Admin({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const competences = loaderData;
  return (
    <div className="p-6 w-full h-full">
      <div className="flex flex-row place-content-between mb-4 items-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          Personal Competences
        </h1>
        {/* display form submission result to user */}
        {actionData?.error && (
          <p className="text-destructive">{actionData.error}</p>
        )}
        {actionData?.success && (
          <p className="text-green">{actionData.success}</p>
        )}

        <AdminItemListAddButton
          label="competence"
          dialogTitle="Add a new competence for candidates"
          dialogDesc="Enter a title for the new competence"
        ></AdminItemListAddButton>
      </div>

      <AdminItemList
        list={competences}
        location="competence"
        title="Competence Name"
      ></AdminItemList>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const label = "competence";
  try {
    // pull out submitted skill as a string to allow for length checking without type errors
    const formData = await request.formData();
    const newItem = formData.get(`new${label}`) as string;

    // temporary: can be done on the database model instead
    if (newItem && newItem.length > 50) {
      return { error: `${label} name too long` };
    }

    // submit to database and inform frontend of success
    // EDIT MODEL HERE PER PAGE
    const response = await PersonalCompetences.create({ title: newItem });
    if (response) {
      return { success: `${label} submitted` };
    }
  } catch (error) {
    // this should also handle errors from the database model
    if (error instanceof Error) {
      return { error: error.message };
    }
  }
}
