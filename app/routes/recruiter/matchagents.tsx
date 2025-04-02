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
import User from "~/db/models/User";
import Recruiter from "~/db/models/Recruiter";
import { Link, redirect } from "react-router";

type MatchAgent = {
  title: string;
  skills: Array<{
    _id: string;
    title: string;
  }>;
  sendEmail: boolean;
};

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUserFromSession(request);
  if (!user) {
    return redirect("/signin");
  }

  const recruiter = await Recruiter.findOne({ userId: user._id }).lean();

  if (!recruiter) {
    return redirect("/recruiter");
  }

  const matchAgent = recruiter.matchAgent || [];

  return {
    matchAgents: matchAgent.map((agent) => ({
      ...agent,
    })),
  };
}

export default function MatchAgents({ loaderData }: Route.ComponentProps) {
  const { matchAgents } = loaderData || { matchAgents: [] };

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
              <ul>
                {matchAgents.map((agent: MatchAgent) => (
                  <li key={agent.title} className="flex items-center">
                    <p className="mr-2">{agent.title}</p>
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
