import { useEffect } from "react";
import type { Route } from "./+types/prompts";
import AdminItemList from "~/components/AdminItemList";
import AdminItemListAddButton from "~/components/AdminItemListAddForm";
import Prompt from "~/db/models/Prompt";
import type { MetaArgs } from "react-router";
import { toast } from "sonner";
import { requireAdmin } from "~/services/auth.server";
import Heading1 from "~/components/Heading1";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Prompts" },
    { name: "description", content: "Prompts Dashboard Page" },
  ];
}
export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const prompts = await Prompt.find().lean();

  // Get the maxlength from the Prompt schema
  const maxLength = Prompt.schema.path("title").options.maxlength[0] || 100;

  return { prompts, maxLength };
}

export default function Admin({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { prompts, maxLength } = loaderData;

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
        <Heading1 title="Prompts" />

        <AdminItemListAddButton
          label="prompt"
          dialogTitle="Add a new prompt for candidates"
          dialogDesc="Enter a title for the new prompt"
          maxLength={maxLength}
        ></AdminItemListAddButton>
      </div>

      <AdminItemList
        list={prompts}
        location="prompt"
        title="Prompt Name"
        disableCapitalize={true}
        maxLength={maxLength}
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

    // Get the maxlength from the Prompt schema
    const maxLength = Prompt.schema.path("title").options.maxlength[0] || 100;

    // Validate input length
    if (newItem.length > maxLength) {
      return { error: `Prompt cannot be longer than ${maxLength} characters` };
    }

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
