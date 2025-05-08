import { useEffect } from "react";
import type { Route } from "./+types/skills";
import AdminItemList from "~/components/admin/AdminItemList";
import AdminItemListAddButton from "~/components/admin/AdminItemListAddForm";
import { toast } from "sonner";
import Skill from "~/db/models/Skill";
import { requireAdmin } from "~/services/auth.server";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard | Skills" },
    { name: "description", content: "Skills Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const skills = await Skill.find().lean();
  return skills;
}

export default function AdminSkillsDashboard({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const skills = loaderData;

  useEffect(() => {
    if (actionData?.success) {
      toast.success(actionData.success);
    }
    // handle error display directly in the form component
  }, [actionData]);

  return (
    <div className="h-full w-full p-6">
      <div className="mb-4 flex flex-row place-content-between items-center">
        <h1 className="mb-4 text-2xl font-bold text-gray-800">Skills</h1>

        <AdminItemListAddButton
          label="skill"
          dialogTitle="Add a new skill for candidates"
          dialogDesc="Enter a title for the new skill"
        />
      </div>

      <AdminItemList
        list={skills}
        location="skill"
        title="Skill Name"
      />
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const label = "skill";
  try {
    // pull out submitted skill as a string to allow for length checking without type errors
    const formData = await request.formData();
    const newItem = formData.get(`new${label}`) as string;

    if (!newItem || newItem.trim() === "") {
      return { error: `Please add a ${label} name` };
    }

    // temporary: can be done on the database model instead
    if (newItem && newItem.length > 50) {
      return { error: `${label} name too long` };
    }

    // Submit to database and let the model handle duplicate validation
    const response = await Skill.create({ title: newItem });
    if (response) {
      return { success: `New ${label} added successfully!` };
    }
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: 'An unexpected error occurred' };
  }
}
