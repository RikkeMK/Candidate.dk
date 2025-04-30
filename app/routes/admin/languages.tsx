import { useEffect } from "react";
import type { Route } from "./+types/skills";
import AdminItemList from "~/components/admin/AdminItemList";
import AdminItemListAddButton from "~/components/admin/AdminItemListAddForm";
import { toast } from "sonner";
import Language from "~/db/models/Language";
import mongoose from "mongoose";
import { requireAdmin } from "~/services/auth.server";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard | Languages" },
    { name: "description", content: "Languages Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const languages = await Language.find().lean();
  return languages;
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
  await requireAdmin(request);

  const label = "language";
  try {
    const formData = await request.formData();
    const newItem = formData.get(`new${label}`) as string;

    const response = await Language.create({ title: newItem });
    if (response) {
      return { success: `${label} submitted` };
    }
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      const errorMessages = Object.values(error.errors).map(
        (err) => err.message,
      );
      return { error: errorMessages.join(", ") };
    } else if (error instanceof Error) {
      return { error: error.message };
    }

    return { error: "An unknown error occurred" };
  }
}
