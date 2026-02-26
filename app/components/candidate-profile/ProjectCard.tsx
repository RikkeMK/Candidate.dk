import { Link } from "react-router";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { CirclePlus, Pen } from "lucide-react";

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

export default function ProjectCard({
  project,
  editable = false,
}: ProjectCardProps) {
  return (
    <Card className="group relative h-80 overflow-hidden p-0">
      <div className="h-50">
        <img
          src={project.image || "https://placehold.co/600x400"}
          alt="Project Image"
          className="h-full w-full object-cover"
        />
      </div>
      <CardHeader>
        <CardTitle>{project.title || "Card Title"}</CardTitle>
        <CardDescription>
          {project.description || "Card Description"}
        </CardDescription>
      </CardHeader>
      {/* Show edit icon on hover only if editable is true */}
      {editable && (
        <div className="bg-gray absolute top-2 right-2 z-10 cursor-pointer rounded-full p-2 opacity-0 transition-opacity group-hover:opacity-100">
          <Link to={`edit-project/${project.slug}`} preventScrollReset>
            <Pen className="fill-blue h-4 w-4" />
          </Link>
        </div>
      )}
      {editable && (
        <Link
          to={`edit-project/${project.slug}`}
          className="absolute inset-0 cursor-pointer"
          preventScrollReset
        />
      )}
    </Card>
  );
}

export function AddProjectCard() {
  return (
    <Card className="group relative h-80 overflow-hidden rounded-lg">
      <CardContent className="hover:gray flex h-full flex-col items-center justify-center gap-1 p-1 text-black">
        <CirclePlus />
        <p>Add new project</p>
      </CardContent>
      <Link
        to="add-project"
        preventScrollReset
        className="absolute inset-0 cursor-pointer"
      />
    </Card>
  );
}
