import { Plus, Trash2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import { SkillBadge } from "~/components/recruiter/SkillBadge";
import { type MatchAgent } from "./MatchAgentModal";

// typescript usage
interface MatchAgentListProps {
  matchAgents: MatchAgent[];
  onAddNewClick: () => void;
  maxAgents: number;
  onDeleteMatchAgent?: (id: string) => void;
}

export function MatchAgentList({
  matchAgents,
  onAddNewClick,
  maxAgents,
  onDeleteMatchAgent,
}: MatchAgentListProps) { // typescript usage
  const canAddMore = matchAgents.length < maxAgents;

  return (
    <div className="flex flex-col gap-4">
      {/* Add new match agent button */}
      <Button
        variant="ghost"
        className="text-primary flex w-full items-center justify-start gap-2"
        onClick={onAddNewClick}
        disabled={!canAddMore}
      >
        <Plus size={16} />
        <span>Add new match agent</span>
      </Button>

      {/* List of existing match agents */}
      {matchAgents.length > 0 ? (
        <div className="mt-2 space-y-4">
          {matchAgents.map((agent) => (
            <div
              key={agent._id}
              className="rounded-lg border border-gray-200 p-4 dark:border-gray-700"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-medium">{agent.title}</h3>
                {onDeleteMatchAgent && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                    onClick={() => agent._id && onDeleteMatchAgent(agent._id)}
                  >
                    <Trash2 size={16} />
                  </Button>
                )}
              </div>

              {agent.skills.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {agent.skills.map((skill) => (
                    <SkillBadge
                      key={skill._id}
                      title={skill.title}
                      active={false}
                    />
                  ))}
                </div>
              )}

              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {agent.sendEmail
                  ? "Email notifications enabled"
                  : "Email notifications disabled"}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-gray-200 p-6 text-center dark:border-gray-700">
          <p className="text-gray-500 dark:text-gray-400">
            You haven't created any match agents yet.
          </p>
        </div>
      )}
    </div>
  );
}
