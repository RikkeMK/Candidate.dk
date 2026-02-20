import { data, Form, Link } from "react-router";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import Skill from "~/db/models/Skill";
import type { Route } from "./+types/create-matchagent";
import { redirect } from "react-router";
import { requireRecruiter } from "~/services/auth.server";
import Recruiter from "~/db/models/Recruiter";
import SelectComboBox from "~/components/SelectComboBox";
import { serialize } from "~/lib/serialize.server";

export async function loader({ params, request }: Route.LoaderArgs) {
  await requireRecruiter(request);
  const { id } = params;
  // Get the skills from the database
  const skills = await Skill.find();

  return serialize({
    skills: skills.map((skill) => ({
      title: skill.title,
      id: skill._id.toString(),
    })),
    id,
  });
}

export default function CreateMatchAgent({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { skills, id } = loaderData;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Create Match Agent</CardTitle>
            <CardDescription>
              Create a new Match Agent to help you find better candidates.
            </CardDescription>
          </CardHeader>
          <Form method="post" className="mx-auto flex w-11/12 flex-col gap-2">
            <label htmlFor="title">
              Match Agent title
              <Input
                type="text"
                name="title"
                required
                placeholder="Match Agent Title"
                className="w-full"
              />
            </label>

            {/* Custom ComboBox Component */}
            <div className="">
              <SelectComboBox
                items={skills}
                placeholder="Select skills..."
                name="skills"
                label="Skills"
                emptyText="No skills found"
              />
            </div>

            {/* Show error message if there is one */}
            {actionData?.error ? (
              <div className="text-red-600">
                <p>{actionData?.error}</p>
              </div>
            ) : null}

            <CardFooter className="mt-4 flex justify-end gap-4 p-0">
              <Link to={`/recruiter/${id}`}>
                <Button variant="outline">Cancel</Button>
              </Link>
              <Button type="submit">Create</Button>
            </CardFooter>
          </Form>
        </Card>
      </div>
    </>
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const { id } = params;
  const user = await requireRecruiter(request);

  try {
    // Get the form data
    const formData = await request.formData();
    const formValues = Object.fromEntries(formData);
    const { title } = formValues;
    const skills = formData.getAll("skills");

    // Validate required fields
    if (!title || skills.length === 0) {
      throw new Error("Please fill out all required fields");
    }

    const newMatchAgent = {
      title,
      skills: skills.map((skill) => skill.toString()),
    };

    // Find the recruiter profile for the user
    const recruiter = await Recruiter.findOne({ userId: user._id });

    if (!recruiter) {
      return redirect(`/recruiter/${id}`);
    }

    if (recruiter.matchAgent.length >= 4) {
      throw new Error("You can only create up to 4 Match Agents");
    }

    await Recruiter.findByIdAndUpdate(recruiter._id, {
      $push: { matchAgent: newMatchAgent },
    });

    return redirect(`/recruiter/${id}`);
  } catch (error) {
    if (error instanceof Error) {
      return data({ error: error.message });
    }
  }
}
