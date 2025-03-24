import { Button } from "~/components/ui/button";
import Skill from "~/db/models/Skill";
import { Edit2, Trash } from "lucide-react";
import type { Route } from "./+types/skills";
import { objectIdToString } from "~/lib/objectId";
import { data, Form } from "react-router";
import { Input } from "~/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";

export async function loader() {
  const skills = await Skill.find().lean();
  return skills;
}

export default function Admin({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const skills = loaderData;
  return (
    <div className="p-6 w-full h-full">
      <div className="flex flex-row place-content-between mb-4 items-center">
        <h1 className="font-bold text-xl">Skills</h1>
        {/* display form submission result to user */}
        {actionData?.error && (
          <p className="text-destructive">{actionData.error}</p>
        )}
        {actionData?.success && (
          <p className="text-green">{actionData.success}</p>
        )}

        <Dialog>
          <DialogTrigger>
            <Button type="button">Add Skill</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Submit a new skill for candidates</DialogTitle>
              <DialogDescription>
                <Form
                  className="flex flex-col gap-2 items-center w-full"
                  method="post"
                >
                  <Input
                    type="text"
                    id="newskill"
                    name="newskill"
                    maxLength={50}
                    className="w-full"
                  ></Input>
                  <DialogTrigger className="w-full">
                    <Button type="submit" className="w-full">
                      Submit
                    </Button>
                  </DialogTrigger>
                </Form>
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
      <div className="flex flex-col gap-2 border-1 border-gray-300 rounded-md shadow-md">
        {skills.map((skill) => (
          <div
            // needed for corrent ID handling
            key={objectIdToString(skill._id)}
            className="flex flex-row place-content-between border-b-1 border-gray-300 px-4 py-1 last:border-b-0 items-center"
          >
            <p className="capitalize">{skill.title}</p>
            <div className="flex flex-row gap-2">
              <div>
                <Edit2 className="fill-blue text-blue h-5" />
              </div>
              <div>
                <Trash className="text-destructive h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  try {
    // pull out submitted skill as a string to allow for length checking without type errors
    const formData = await request.formData();
    const newSkill = formData.get("newskill") as string;

    // temporary: can be done on the database model instead
    if (newSkill && newSkill.length > 50) {
      return data({ error: "Skill name too long" });
    }

    // submit to database and inform frontend of success
    const response = await Skill.create({ title: newSkill });
    if (response) {
      return data({ success: "Skill submitted" });
    }
  } catch (error) {
    // this should also handle errors from the database model
    if (error instanceof Error) {
      return data({ error: error.message });
    }
  }
}
