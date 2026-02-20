import { useEffect } from "react";
import type { MetaArgs } from "react-router";
import { toast } from "sonner";
import AdminItemList from "~/components/admin/ItemList";
import AdminItemListAddButton from "~/components/admin/ItemListAddForm";
import Education from "~/db/models/Education";
import type { Route } from "./+types/skills";
import { requireAdmin } from "~/services/auth.server";
import { serialize } from "~/lib/serialize.server";
import Heading1 from "~/components/typography/Heading1";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Educations" },
    { name: "description", content: "Educations Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const educations = await Education.find().lean();
  return serialize(educations);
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
  }, [actionData]);

  return (
    <div className="h-full w-full p-6">
      <div className="mb-4 flex flex-row place-content-between items-center">
        <Heading1>Educations</Heading1>

        <AdminItemListAddButton
          label="education"
          dialogTitle="Add a new education for candidates"
          dialogDesc="Enter a title for the new education"
        ></AdminItemListAddButton>
      </div>

      <AdminItemList
        list={educations}
        location="education"
        title="Education title"
      ></AdminItemList>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const label = "education";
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
    const response = await Education.create({ title: newItem });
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
