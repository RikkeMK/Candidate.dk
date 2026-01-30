import { Link } from "react-router";
import { Pencil } from "lucide-react";

// typescript usage
interface EditButtonProps {
  to: string;
  title?: string;
}

export default function EditButton({ to, title }: EditButtonProps) { // typescript usage
  return (
    <Link to={to} title={title} preventScrollReset>
      <Pencil className="text-blue hover:fill-blue h-4 w-4" />
    </Link>
  );
}
