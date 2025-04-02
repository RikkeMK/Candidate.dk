import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import EditButton from "~/components/EditButton";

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
