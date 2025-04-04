import { useEffect } from "react";
import type { Route } from "./+types/skills";
import AdminItemList from "~/components/AdminItemList";
import AdminItemListAddButton from "~/components/AdminItemListAddForm";
import { toast } from "sonner";
import Language from "~/db/models/Language";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard | Languages" },
    { name: "description", content: "Languages Dashboard Page" },
  ];
}

export async function loader() {
  const languages = await Language.find().lean();
  return languages;
}

export default function Admin({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const languages = loaderData;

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
        <h1 className="mb-4 text-2xl font-bold text-gray-800">Languages</h1>

        <AdminItemListAddButton
          label="language"
          dialogTitle="Add a new language for candidates"
          dialogDesc="Enter a title for the new language"
        ></AdminItemListAddButton>
      </div>

      <AdminItemList
        list={languages}
        location="language"
        title="Language Name"
      ></AdminItemList>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const label = "language";
  try {
    // pull out submitted language as a string to allow for length checking without type errors
    const formData = await request.formData();
    const newItem = formData.get(`new${label}`) as string;

    // temporary: can be done on the database model instead
    if (newItem && newItem.length > 50) {
      return { error: `${label} name too long` };
    }

    // submit to database and inform frontend of success
    const response = await Language.create({ title: newItem });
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
