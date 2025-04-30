import { Link } from "react-router";
import { Pen } from "lucide-react";

interface EditButtonProps {
  to: string;
  title?: string;
}

export default function EditButton({ to, title }: EditButtonProps) {
  return (
    <Link to={to} title={title} preventScrollReset>
      <Pen className="fill-blue h-4 w-4 hover:fill-black hover:text-black" />
    </Link>
  );
}
