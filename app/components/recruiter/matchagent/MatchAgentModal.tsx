import { X } from "lucide-react";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { CreateMatchAgent } from "./CreateMatchAgent";
import { MatchAgentList } from "./MatchAgentList";

// typescript usage
export interface MatchAgent {
  _id?: string;
  title: string;
  skills: Array<{
    _id: string;
    title: string;
  }>;
  sendEmail: boolean;
}

interface MatchAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  matchAgents: MatchAgent[];
  maxAgents?: number;
  onAddMatchAgent: (matchAgent: Omit<MatchAgent, "_id">) => void;
  onDeleteMatchAgent?: (id: string) => void;
}

export function MatchAgentModal({
  isOpen,
  onClose,
  matchAgents = [],
  maxAgents = 4, // Default max agents is 4 as shown in UI
  onAddMatchAgent,
  onDeleteMatchAgent,
}: MatchAgentModalProps) {
  const [view, setView] = useState<"list" | "create">("list");

  const handleCloseModal = () => {
    setView("list");
    onClose();
  };

  const handleAddNewClick = () => {
    setView("create");
  };

  const handleCancelCreate = () => {
    setView("list");
  };

  const handleCreateSuccess = (matchAgent: Omit<MatchAgent, "_id">) => {
    onAddMatchAgent(matchAgent);
    setView("list");
  };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>
            {view === "list"
              ? `Matching Agents ${matchAgents.length}/${maxAgents}`
              : "Create New Matching Agent"}
          </CardTitle>
          <button
            onClick={handleCloseModal}
            className="rounded-full p-1 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <X className="h-4 w-4" />
          </button>
        </CardHeader>
        <CardContent>
          {view === "list" ? (
            <MatchAgentList
              matchAgents={matchAgents}
              onAddNewClick={handleAddNewClick}
              maxAgents={maxAgents}
              onDeleteMatchAgent={onDeleteMatchAgent}
            />
          ) : (
            <CreateMatchAgent
              onCancel={handleCancelCreate}
              onSubmit={handleCreateSuccess}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
