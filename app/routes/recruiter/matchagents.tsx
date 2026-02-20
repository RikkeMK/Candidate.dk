import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { requireRecruiter } from "~/services/auth.server";
import { serialize } from "~/lib/serialize.server";
import type { Route } from "./+types/matchagents";
import Recruiter from "~/db/models/Recruiter";
import { data, Form, Link, redirect } from "react-router";
import { Pencil, Trash } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";

export async function loader({ params, request }: Route.LoaderArgs) {
  const user = await requireRecruiter(request);
  const { id } = params;

  const recruiter = await Recruiter.findOne({ userId: user._id }).lean();

  if (!recruiter) {
    return redirect(`/recruiter/${id}`);
  }

  const matchAgents = recruiter.matchAgent || [];

  return serialize({
    matchAgents: matchAgents.map((agent) => ({
      id: agent._id.toString(),
      ...agent,
    })),
    id,
  });
}

export default function MatchAgents({ loaderData }: Route.ComponentProps) {
  const { matchAgents, id } = loaderData;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>
              <p>Your Match Agents ({matchAgents.length}/4)</p>
            </CardTitle>
            <CardDescription>
              Use match agents to help find the best candidates for you. Choose
              skills and filter candidates based on their skills. You can use
              the match agent to search under
              <span className="font-semibold">candidates for you</span>.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {matchAgents.length > 0 ? (
              <ul className="space-y-2 rounded-md bg-white p-4">
                {matchAgents.map((agent, index) => (
                  <li
                    key={agent.id}
                    className="flex border-b border-gray-200 py-2"
                  >
                    <Link
                      to={`/recruiter/${id}/edit-matchagent/${agent.id}`}
                      className="flex w-full items-center justify-between"
                    >
                      <p className="text-sm font-light">
                        #{index + 1} - <span>{agent.title}</span>
                      </p>
                      <Pencil className="h-4 w-4" />
                    </Link>

                    <Dialog>
                      <DialogTrigger>
                        <Trash className="ml-4 h-4 w-4 cursor-pointer text-red-500 hover:text-red-700" />
                      </DialogTrigger>
                      <DialogContent>
                        <Form
                          method="delete"
                          className="ml-2 flex items-center"
                        >
                          <input
                            type="hidden"
                            name="matchAgentId"
                            value={agent.id}
                          />
                          <DialogHeader>
                            <DialogTitle>Are you absolutely sure?</DialogTitle>
                            <DialogDescription>
                              This action cannot be undone. This will
                              permanently delete the match agent from your
                              account.
                            </DialogDescription>
                            <div className="flex items-center justify-end gap-2">
                              <DialogTrigger asChild>
                                <Button variant="outline" className="mt-4">
                                  Cancel
                                </Button>
                              </DialogTrigger>
                              <Button
                                type="submit"
                                variant="destructive"
                                className="mt-4"
                              >
                                Yes, I'm sure
                              </Button>
                            </div>
                          </DialogHeader>
                        </Form>
                      </DialogContent>
                    </Dialog>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">
                No match agents created yet.
              </p>
            )}
          </CardContent>
          <CardFooter className="flex justify-end gap-4">
            <Link to={`/recruiter/${id}`}>
              <Button variant="outline">Cancel</Button>
            </Link>
            {matchAgents.length >= 4 ? (
              <Button disabled>Create</Button>
            ) : (
              <Link to={`/recruiter/${id}/create-matchagent`}>
                <Button>Create</Button>
              </Link>
            )}
          </CardFooter>
        </Card>
      </div>
    </>
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const user = await requireRecruiter(request);
  const { id } = params;

  try {
    const recruiter = await Recruiter.findOne({ userId: user._id }).lean();

    if (!recruiter) {
      return redirect(`/recruiter/${id}`);
    }

    const formData = new URLSearchParams(await request.text());
    const matchAgentId = formData.get("matchAgentId");

    if (matchAgentId) {
      await Recruiter.updateOne(
        { _id: recruiter._id },
        { $pull: { matchAgent: { _id: matchAgentId } } },
      );
    }

    return redirect(`/recruiter/${id}/matchagents`);
  } catch (error) {
    if (error instanceof Error) {
      return data({ error: error.message });
    }
  }
}
