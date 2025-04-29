import type { Route } from "./+types/skills";
import AdminItemList from "~/components/AdminItemList";
import Program from "~/db/models/Program";
import AdminItemListAddButton from "~/components/AdminItemListAddForm";
import { useEffect } from "react";
import { toast } from "sonner";

import type { MetaArgs } from "react-router";
import { requireAdmin } from "~/services/auth.server";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Programs" },
    { name: "description", content: "Programs Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const programs = await Program.find().lean();
  return programs;
}

export default function AdminProgramsDashboard({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const programs = loaderData;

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
        <h1 className="mb-4 text-2xl font-bold text-gray-800">Programs</h1>
        {/* display form submission result to user */}
        {actionData?.error && (
          <p className="text-destructive">{actionData.error}</p>
        )}
        {actionData?.success && (
          <p className="text-green">{actionData.success}</p>
        )}

        <AdminItemListAddButton
          label="program"
          dialogTitle="Add a new Program for candidates"
          dialogDesc="Enter a title for the new program"
        ></AdminItemListAddButton>
      </div>

      <AdminItemList
        list={programs}
        location="program"
        title="Program Name"
      ></AdminItemList>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);

  const label = "program";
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
    const response = await Program.create({ title: newItem });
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
