import { ArrowLeft } from "lucide-react";
import React from "react";

interface BackButtonProps {
  onClick: () => void;
}

const BackButton: React.FC<BackButtonProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="mr-1 rounded-md p-1 text-gray-600 hover:bg-gray-200 lg:mr-2"
      aria-label="Back"
    >
      <ArrowLeft className="h-5 w-5" />
    </button>
  );
};

export default BackButton;
