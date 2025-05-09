import { Link } from "react-router";
import { Pencil } from "lucide-react";

interface EditButtonProps {
  to: string;
  title?: string;
}

export default function EditButton({ to, title }: EditButtonProps) {
  return (
    <Link to={to} title={title} preventScrollReset>
      <Pencil className="border-blue hover:fill-blue h-4 w-4 hover:text-black" />
    </Link>
  );
}
