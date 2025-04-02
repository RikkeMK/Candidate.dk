import { Link } from "react-router";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { CirclePlus } from "lucide-react";


interface Project {
  image?: string;
  title?: string;
  description?: string;
}

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Card className="relative h-80 overflow-hidden pt-0">
      <CardContent className="p-0">
        <img
          src={project.image || "https://placehold.co/600x400"}
          alt="Project Image"
          className="h-50 w-full object-cover"
        />
      </CardContent>
      <CardHeader>
        <CardTitle>{project.title || "Card Title"}</CardTitle>
        <CardDescription>
          {project.description || "Card Description"}
        </CardDescription>
      </CardHeader>
    </Card>
  );
}

export function AddProjectCard () {
  return (
    <Card className="h-80 overflow-hidden">
      <CardContent className="flex flex-col h-full items-center justify-center cursor-pointer gap-1 p-1 text-black hover:gray">
        <Link to="add-project" className="flex flex-col items-center justify-center gap-1">
            <CirclePlus />
            <p>Add new project</p>
        </Link>
      </CardContent>
    </Card>
  );
}
