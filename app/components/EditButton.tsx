import { Link } from "react-router";
import { Pen } from "lucide-react";

interface EditButtonProps {
  to: string;
  title?: string;
}

export default function EditButton ({ to, title }: EditButtonProps) {
  return (
    <Link to={to} title={title}>
      <Pen className="w-4 h-4 fill-blue hover:fill-black hover:text-black" />
    </Link>
  );
};
