// routes/recruiter/match-agent/create.tsx
import { useNavigate } from "react-router";
import { MaxWidth } from "~/components/recruiter/MaxWidth";
import { CreateMatchAgent } from "~/components/recruiter/matchagent/CreateMatchAgent";
import { type MatchAgent } from "~/components/recruiter/matchagent/MatchAgentModal";

export default function MatchAgentCreate() {
  const navigate = useNavigate();

  const handleCancel = () => {
    navigate("/recruiter-profile/match-agent");
  };

  const handleCreateSuccess = (matchAgent: Omit<MatchAgent, "_id">) => {
    // This would connect to your API later
    console.log("Created match agent:", matchAgent);
    navigate("/recruiter-profile/match-agent");
  };

  return (
    <MaxWidth paddingY>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Create Match Agent</h1>

        <CreateMatchAgent
          onCancel={handleCancel}
          onSubmit={handleCreateSuccess}
        />
      </div>
    </MaxWidth>
  );
}
