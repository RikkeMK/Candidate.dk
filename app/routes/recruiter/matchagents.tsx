import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { getUserFromSession } from "~/services/auth.server";
import type { Route } from "./+types/matchagents";
import Recruiter from "~/db/models/Recruiter";
import { Link, redirect } from "react-router";
import { ChevronRight } from "lucide-react";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUserFromSession(request);
  if (!user) {
    return redirect("/signin");
  }

  const recruiter = await Recruiter.findOne({ userId: user._id }).lean();

  if (!recruiter) {
    return redirect("/recruiter");
  }

  const matchAgents = recruiter.matchAgent || [];

  return {
    matchAgents: matchAgents.map((agent) => ({
      id: agent._id.toString(),
      ...agent,
    })),
  };
}

export default function MatchAgents({ loaderData }: Route.ComponentProps) {
  const { matchAgents } = loaderData;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>
              <p>Your Match Agents ({matchAgents.length}/4)</p>
            </CardTitle>
            <CardDescription>
              These are your current match agents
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
                      to={`/recruiter/edit-matchagent/${agent.id}`}
                      className="flex w-full items-center justify-between"
                    >
                      <p className="text-sm font-light">
                        #{index + 1} - <span>{agent.title}</span>
                      </p>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">
                No match agents created yet.
              </p>
            )}
          </CardContent>
          <CardFooter className="flex gap-4">
            <Link to="/recruiter/create-matchagent">
              <Button>Create</Button>
            </Link>
            <Link to="/recruiter">
              <Button variant="destructive">Cancel</Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}
