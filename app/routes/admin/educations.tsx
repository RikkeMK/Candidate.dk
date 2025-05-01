import { useEffect } from "react";
import type { MetaArgs } from "react-router";
import { toast } from "sonner";
import AdminItemList from "~/components/admin/AdminItemList";
import AdminItemListAddButton from "~/components/admin/AdminItemListAddForm";
import Education from "~/db/models/Education";
import type { Route } from "./+types/skills";
import { requireAdmin } from "~/services/auth.server";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Educations" },
    { name: "description", content: "Educations Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const educations = await Education.find().lean();
  return educations;
}

export default function AdminEducationsDashboard({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const educations = loaderData;

  useEffect(() => {
    if (actionData?.success) {
      toast.success(actionData.success);
    }
    if (actionData?.error) {
      toast.error(actionData.error, {
        duration: Infinity,
      });
    }
  }, [actionData]);

  return (
    <div className="h-full w-full p-6">
      <div className="mb-4 flex flex-row place-content-between items-center">
        <h1 className="mb-4 text-2xl font-bold text-gray-800">Educations</h1>

        <AdminItemListAddButton
          label="education"
          dialogTitle="Add a new education for candidates"
          dialogDesc="Enter a title for the new education"
        ></AdminItemListAddButton>
      </div>

      <AdminItemList
        list={educations}
        location="education"
        title="Education Name"
      ></AdminItemList>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);

  const label = "education";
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
    const response = await Education.create({ title: newItem });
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
