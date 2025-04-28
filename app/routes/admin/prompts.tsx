import { useEffect } from "react";
import type { Route } from "./+types/skills";
import AdminItemList from "~/components/AdminItemList";
import AdminItemListAddButton from "~/components/AdminItemListAddForm";
import Prompt from "~/db/models/Prompt";
import type { MetaArgs } from "react-router";
import { toast } from "sonner";
import { requireAdmin } from "~/services/auth.server";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Prompts" },
    { name: "description", content: "Prompts Dashboard Page" },
  ];
}
export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const prompts = await Prompt.find().lean();
  return prompts;
}

export default function Admin({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const prompts = loaderData;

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
        <h1 className="mb-4 text-2xl font-bold text-gray-800">Prompts</h1>

        <AdminItemListAddButton
          label="prompt"
          dialogTitle="Add a new prompt for candidates"
          dialogDesc="Enter a title for the new prompt"
          maxLength={null}
        ></AdminItemListAddButton>
      </div>

      <AdminItemList
        list={prompts}
        location="prompt"
        title="Prompt Name"
        disableCapitalize={true}
      ></AdminItemList>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);

  const label = "prompt";
  try {
    // pull out submitted prompt as a string
    const formData = await request.formData();
    const newItem = formData.get(`new${label}`) as string;

    // submit to database and inform frontend of success
    const response = await Prompt.create({ title: newItem });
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
