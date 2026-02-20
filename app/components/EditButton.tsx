import { Link } from "react-router";
import { Pencil } from "lucide-react";

interface EditButtonProps {
  to: string;
  title?: string;
}

export default function EditButton({ to, title }: EditButtonProps) {
  return (
    <Link to={to} title={title} preventScrollReset aria-label={title || "Edit"}>
      <Pencil
        className="text-blue hover:fill-blue h-5 w-5"
      />
    </Link>
  );
}
