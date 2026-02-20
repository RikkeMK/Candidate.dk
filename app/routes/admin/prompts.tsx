import { useEffect } from "react";
import type { Route } from "./+types/prompts";
import AdminItemList from "~/components/admin/ItemList";
import AdminItemListAddButton from "~/components/admin/ItemListAddForm";
import Prompt from "~/db/models/Prompt";
import type { MetaArgs } from "react-router";
import { toast } from "sonner";
import { requireAdmin } from "~/services/auth.server";
import { serialize } from "~/lib/serialize.server";
import Heading1 from "~/components/typography/Heading1";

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

  return serialize({ prompts, maxLength });
}

export default function AdminPromptsDashboard({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { prompts, maxLength } = loaderData;

  useEffect(() => {
    if (actionData?.success) {
      toast.success(actionData.success);
    }
  }, [actionData]);

  return (
    <div className="h-full w-full p-6">
      <div className="mb-4 flex flex-row place-content-between items-center">
        <Heading1>Prompts</Heading1>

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
        title="Prompt title"
        maxLength={maxLength}
      ></AdminItemList>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const label = "prompt";
  try {
    // pull out submitted item as a string to allow for length checking without type errors
    const formData = await request.formData();
    const newItem = formData.get(`new${label}`) as string;

    if (!newItem || newItem.trim() === "") {
      return { error: `Please add a ${label} title` };
    }

    // temporary: can be done on the database model instead
    if (newItem && newItem.length > 50) {
      return { error: `${label} title too long` };
    }

    // Submit to database and let the model handle duplicate validation
    const response = await Prompt.create({ title: newItem });
    if (response) {
      return { success: `New ${label} added successfully!` };
    }
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: "An unexpected error occurred" };
  }
}
