import { Button } from "~/components/ui/button";
import Skill from "~/db/models/Skill";
import type { Route } from "./+types/skills";
import { Form } from "react-router";
import { Input } from "~/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import AdminItemList from "~/components/AdminItemList";
import { toast } from "sonner"

export async function loader() {
  const skills = await Skill.find().lean();
  return skills;
}

export default function Admin({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const skills = loaderData;
  const toastmsg = () => {
    toast("This is a test messaage");
  }

  const toastmsgGood = () => {
    toast.success("This is a test messaage");
  }

  const toastmsgBad = () => {
    toast.error("This is a test messaage");
  }
  return (
    <div className="h-full w-full p-6">
      <div className="mb-4 flex flex-row place-content-between items-center">
        <h1 className="mb-4 text-2xl font-bold text-gray-800">Skills</h1>
        {/* display form submission result to user */}
        {actionData?.error && (
          <p className="text-destructive">{actionData.error}</p>
        )}
        {actionData?.success && (
          <p className="text-green">{actionData.success}</p>
        )}

        <Dialog>
          <DialogTrigger asChild>
            <Button type="button">Add Skill</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Submit a new skill for candidates</DialogTitle>
              <DialogDescription className="mb-4">
                Enter a title for the new skill
              </DialogDescription>
              <Form className="flex w-full flex-col gap-2" method="post">
                <Input
                  type="text"
                  id="newskill"
                  name="newskill"
                  placeholder="Skill name"
                  maxLength={50}
                  className="w-full"
                ></Input>
                <div className="flex w-full flex-row gap-4">
                  <DialogTrigger className="w-full" asChild>
                    <Button type="reset" className="w-full" variant="outline">
                      Cancel
                    </Button>
                  </DialogTrigger>
                  <DialogTrigger className="w-full" asChild>
                    <Button type="submit" className="w-full">
                      Submit
                    </Button>
                  </DialogTrigger>
                </div>
              </Form>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>

      <AdminItemList
        list={skills}
        location="skill"
        title="Skill Title"
      ></AdminItemList>

      <Button onClick={toastmsg}>TEST NOTIF</Button>
      <Button onClick={toastmsgGood}>TEST GOOD</Button>

      <Button onClick={toastmsgBad}>TEST BAD</Button>

    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const label = "skill";
  try {
    // pull out submitted skill as a string to allow for length checking without type errors
    const formData = await request.formData();
    const newItem = formData.get(`new${label}`) as string;

    // temporary: can be done on the database model instead
    if (newItem && newItem.length > 50) {
      return { error: `${label} name too long` };
    }

    // submit to database and inform frontend of success
    // EDIT MODEL HERE PER PAGE
    const response = await Skill.create({ title: newItem });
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
