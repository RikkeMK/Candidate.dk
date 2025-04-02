import { Link } from "react-router";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { CirclePlus, Pen } from "lucide-react";
import { useParams } from "react-router";


interface Project {
  slug?: string;
  image?: string;
  title?: string;
  description?: string;
}

interface ProjectCardProps {
  project: Project;
  editable?: boolean;
}

export default function ProjectCard({ project, editable = false }: ProjectCardProps) {

  return (
    <Link
    to={`edit-project/${project.slug}`}

      className="group relative block overflow-hidden rounded-lg shadow hover:cursor-pointer"
    >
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
        {/* Show edit icon on hover only if editable is true */}
        {editable && (
          <div className="absolute top-2 right-2 z-10 rounded-full bg-white p-2 opacity-0 transition-opacity group-hover:opacity-100">
            <Pen className="h-4 w-4 text-gray-800" />
          </div>
        )}
      </Card>
    </Link>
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
