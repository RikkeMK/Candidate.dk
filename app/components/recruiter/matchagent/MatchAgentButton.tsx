import { useState } from "react";
import { Button } from "~/components/ui/button";
import { MatchAgentModal, type MatchAgent } from "./MatchAgentModal";

interface MatchAgentButtonProps {
  variant?: "default" | "outline" | "secondary";
  matchAgents: MatchAgent[];
  onAddMatchAgent: (matchAgent: Omit<MatchAgent, "_id">) => void;
  onDeleteMatchAgent?: (id: string) => void;
  maxAgents?: number;
  className?: string;
}

export function MatchAgentButton({
  variant = "secondary",
  matchAgents = [],
  onAddMatchAgent,
  onDeleteMatchAgent,
  maxAgents = 4,
  className,
}: MatchAgentButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <Button variant={variant} onClick={handleOpenModal} className={className}>
        Match Agents
      </Button>

      {isModalOpen && (
        <MatchAgentModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          matchAgents={matchAgents}
          onAddMatchAgent={onAddMatchAgent}
          onDeleteMatchAgent={onDeleteMatchAgent}
          maxAgents={maxAgents}
        />
      )}
    </>
  );
}
