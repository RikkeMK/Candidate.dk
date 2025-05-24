import { useEffect } from "react";
import type { Route } from "./+types/skills";
import AdminItemList from "~/components/admin/AdminItemList";
import AdminItemListAddButton from "~/components/admin/AdminItemListAddForm";
import PersonalCompetences from "~/db/models/PersonalCompetences";
import { toast } from "sonner";

import type { MetaArgs } from "react-router";
import { requireAdmin } from "~/services/auth.server";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Competences" },
    { name: "description", content: "Competences Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);

  const competences = await PersonalCompetences.find().lean();
  console.log(competences);
  return competences;
}

export default function AdminCompetencesDashboard({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const competences = loaderData;

  useEffect(() => {
    if (actionData?.success) {
      toast.success(actionData.success);
    }
  }, [actionData]);

  return (
    <div className="h-full w-full p-6">
      <div className="mb-4 flex flex-row place-content-between items-center">
        <h1 className="mb-4 text-2xl font-bold text-gray-800">
          Personal competences
        </h1>

        <AdminItemListAddButton
          label="competence"
          dialogTitle="Add a new competence for candidates"
          dialogDesc="Enter a title for the new competence"
        ></AdminItemListAddButton>
      </div>

      <AdminItemList
        list={competences}
        location="competence"
        title="Competence name"
      ></AdminItemList>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);

  const label = "competence";
  try {
    // Pull out submitted item as a string
    const formData = await request.formData();
    const newItem = formData.get(`new${label}`) as string;

    // Check for empty submission
    if (!newItem || newItem.trim() === "") {
      return { error: `Please enter a ${label} name` };
    }

    // Check length
    if (newItem.length > 50) {
      return { error: `${label} name cannot be longer than 50 characters` };
    }

    // Check for duplicates
    const existingItem = await PersonalCompetences.findOne({
      title: { $regex: new RegExp(`^${newItem}$`, "i") }, // Case-insensitive match
    });

    if (existingItem) {
      return { error: `A ${label} with this name already exists` };
    }

    // Submit to database
    const response = await PersonalCompetences.create({ title: newItem });
    if (response) {
      return { success: `${label} added successfully` };
    }
  } catch (error) {
    // Handle other errors
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: `Failed to create ${label}` };
  }
}
