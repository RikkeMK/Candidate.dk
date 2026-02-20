import { useEffect } from "react";
import type { Route } from "./+types/skills";
import AdminItemList from "~/components/admin/ItemList";
import AdminItemListAddButton from "~/components/admin/ItemListAddForm";
import { toast } from "sonner";
import Language from "~/db/models/Language";
import { requireAdmin } from "~/services/auth.server";
import { serialize } from "~/lib/serialize.server";
import Heading1 from "~/components/typography/Heading1";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard | Languages" },
    { name: "description", content: "Languages Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const languages = await Language.find().lean();
  return serialize(languages);
}

export default function AdminLanguagesDashboard({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const languages = loaderData;

  useEffect(() => {
    if (actionData?.success) {
      toast.success(actionData.success);
    }
  }, [actionData]);

  return (
    <div className="h-full w-full p-6">
      <div className="mb-4 flex flex-row place-content-between items-center">
        <Heading1>Languages</Heading1>

        <AdminItemListAddButton
          label="language"
          dialogTitle="Add a new language for candidates"
          dialogDesc="Enter a title for the new language"
        ></AdminItemListAddButton>
      </div>

      <AdminItemList
        list={languages}
        location="language"
        title="Language title"
      ></AdminItemList>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const label = "language";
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
    const response = await Language.create({ title: newItem });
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
