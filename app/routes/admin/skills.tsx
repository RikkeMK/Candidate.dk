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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import EditItemForm from "~/components/EditItemForm";
import DeleteItemForm from "~/components/DeleteItemForm";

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
                <p className="mb-4">Enter a title for the new skill</p>

                <Form className="flex flex-col gap-2 w-full" method="post">
                  <Input
                    type="text"
                    id="newskill"
                    name="newskill"
                    placeholder="Skill name"
                    maxLength={50}
                    className="w-full"
                  ></Input>
                  <div className="w-full flex flex-row gap-4">
                    <DialogTrigger className="w-full">
                      <Button type="reset" className="w-full" variant="outline">
                        Cancel
                      </Button>
                    </DialogTrigger>
                    <DialogTrigger className="w-full">
                      <Button type="submit" className="w-full">
                        Submit
                      </Button>
                    </DialogTrigger>
                  </div>
                </Form>
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Skill name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {skills.map((skill) => (
            <TableRow
              // needed for corrent ID handling
              key={objectIdToString(skill._id)}
            >
              <TableCell className="flex flex-row place-content-between">
                <p className="capitalize">{skill.title}</p>
                <div className="flex flex-row gap-2">
                  <EditItemForm
                    itemId={objectIdToString(skill._id)}
                    location="skills"
                    prev={skill.title}
                  ></EditItemForm>
                  <DeleteItemForm
                    itemId={objectIdToString(skill._id)}
                    location="skills"
                    prev={skill.title}
                  ></DeleteItemForm>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="flex flex-col gap-2 border-1 border-gray-300 rounded-md shadow-md"></div>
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
      return { error: "Skill name too long" };
    }

    // submit to database and inform frontend of success
    const response = await Skill.create({ title: newSkill });
    if (response) {
      return { success: "Skill submitted" };
    }
  } catch (error) {
    // this should also handle errors from the database model
    if (error instanceof Error) {
      return { error: error.message };
    }
  }
}
