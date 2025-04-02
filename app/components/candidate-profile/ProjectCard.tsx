import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import EditButton from "~/components/EditButton";
import { CirclePlus } from "lucide-react";

interface ProjectCardProps {
  editable?: boolean;
}

export default function ProjectCard({ editable = false }: ProjectCardProps) {
  return (
    <Card className="relative h-auto overflow-hidden pt-0">
      {editable && (
        <div className="absolute top-2 right-2 z-10">
          <EditButton to="/edit/project/1" title="Edit project" />
        </div>
      )}
      <CardContent className="p-0">
        <img
          src="https://placehold.co/600x400"
          alt="Project Image"
          className="h-full w-full object-cover"
        />
      </CardContent>
      <CardHeader>
        <CardTitle>Card Title</CardTitle>
        <CardDescription>Card Description</CardDescription>
      </CardHeader>
    </Card>
  );
}

export function AddProjectCard () {
  return (
    <Card className="h-60 overflow-hidden">
      <CardContent className="flex flex-col h-full items-center justify-center cursor-pointer gap-1 p-1 text-black hover:gray">
            <CirclePlus />
            <p>Add new project</p>
      </CardContent>
    </Card>
  );
}
