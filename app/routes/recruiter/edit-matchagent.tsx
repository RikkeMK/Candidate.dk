import { requireRecruiter } from "~/services/auth.server";
import type { Route } from "./+types/edit-matchagent";
import { data, Form, Link, redirect } from "react-router";
import Recruiter from "~/db/models/Recruiter";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import Skill from "~/db/models/Skill";
import SelectComboBox from "~/components/SelectComboBox";
import { Input } from "~/components/ui/input";
import { Checkbox } from "~/components/ui/checkbox";

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireRecruiter(request);
  const { id, matchAgentId } = params;

  const recruiter = await Recruiter.findOne({ userId: user._id }).lean();
  if (!recruiter) {
    return redirect(`/recruiter/${id}`);
  }

  const currentMatchAgent = recruiter.matchAgent.find(
    (agent) => agent._id.toString() === matchAgentId,
  );
  if (!currentMatchAgent) {
    return redirect(`/recruiter/${id}/matchagents`);
  }

  const skills = await Skill.find();
  const matchAgentSkillIds = currentMatchAgent.skills.map((id) =>
    id.toString(),
  );

  return {
    matchAgent: {
      ...currentMatchAgent,
      skills: matchAgentSkillIds,
      sendEmail: currentMatchAgent.sendEmail,
    },
    skills: skills.map((skill) => ({
      title: skill.title,
      id: skill._id.toString(),
    })),
    id,
  };
}

export default function EditMatchAgent({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { matchAgent, skills, id } = loaderData;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Edit Match Agent</CardTitle>
            <CardDescription>
              Edit and update your match agent. You can add or remove skills and
              change the title.
            </CardDescription>
          </CardHeader>
          <Form method="post" className="mx-auto flex w-11/12 flex-col gap-2">
            <label htmlFor="title">
              Match Agent title
              <Input
                type="text"
                name="title"
                required
                defaultValue={matchAgent.title || ""}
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
                defaultSelected={matchAgent.skills}
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                name="sendEmail"
                defaultChecked={matchAgent.sendEmail}
                className="size-5 bg-white"
              />
              <label htmlFor="sendEmail">Send email?</label>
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
              <Button type="submit">Update</Button>
            </CardFooter>
          </Form>
        </Card>
      </div>
    </>
  );
}

export async function action({ request, params }: Route.ActionArgs) {
  const user = await requireRecruiter(request);
  const { id } = params;

  try {
    // Get the form data
    const formData = await request.formData();
    const formValues = Object.fromEntries(formData);
    const { title, sendEmail } = formValues;
    const skills = formData.getAll("skills");

    // Validate required fields
    if (!title || skills.length === 0) {
      throw new Error("Please fill out all required fields");
    }

    const updatedMatchAgent = {
      title,
      skills: skills.map((skill) => skill.toString()),
      sendEmail: sendEmail === "on", // Convert checkbox value to boolean
    };

    // Find the recruiter profile for the user
    const recruiter = await Recruiter.findOne({ userId: user._id });

    if (!recruiter) {
      return redirect(`/recruiter/${id}`);
    }

    await Recruiter.findOneAndUpdate(
      {
        _id: recruiter._id, // recruiter id
        "matchAgent._id": params.matchAgentId, // match agent id should match the id in params
      },
      {
        $set: {
          "matchAgent.$": {
            ...updatedMatchAgent,
            _id: params.matchAgentId,
          },
        },
      },
    );

    return redirect(`/recruiter/${id}`);
  } catch (error) {
    if (error instanceof Error) {
      return data({ error: error.message });
    }
  }
}
