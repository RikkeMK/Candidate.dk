// routes/recruiter/match-agent/index.tsx

import { useLoaderData, Link } from "react-router";
import { MaxWidth } from "~/components/recruiter/MaxWidth";
import { MatchAgentList } from "~/components/recruiter/matchagent/MatchAgentList";
import { Button } from "~/components/ui/button";
import { type MatchAgent } from "~/components/recruiter/matchagent/MatchAgentModal";

// Add a simple loader to provide the match agents data
export async function loader() {
  // This is temporary dummy data until you connect to your real data source
  return {
    matchAgents: [
      {
        _id: "1",
        title: "Frontend Developer",
        skills: [
          { _id: "s1", title: "JavaScript" },
          { _id: "s2", title: "React" },
        ],
        sendEmail: false,
      },
      {
        _id: "2",
        title: "Backend Developer",
        skills: [
          { _id: "s3", title: "Python" },
          { _id: "s4", title: "Node.js" },
        ],
        sendEmail: true,
      },
    ],
  };
}

export default function MatchAgentIndex() {
  // Get the data from the loader
  const { matchAgents } = useLoaderData<typeof loader>();

  const handleDeleteMatchAgent = (id: string) => {
    // This would connect to your API later
    console.log(`Delete match agent with id: ${id}`);
  };

  return (
    <MaxWidth paddingY>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Your Match Agents</h1>
        <Button asChild>
          <Link to="/recruiter-profile/match-agent/create">
            Create New Match Agent
          </Link>
        </Button>
      </div>

      <MatchAgentList
        matchAgents={matchAgents}
        onAddNewClick={() =>
          (window.location.href = "/recruiter-profile/match-agent/create")
        }
        maxAgents={4}
        onDeleteMatchAgent={handleDeleteMatchAgent}
      />

      <div className="mt-8">
        <Button variant="outline" asChild>
          <Link to="/recruiter">Back to Profile</Link>
        </Button>
      </div>
    </MaxWidth>
  );
}
