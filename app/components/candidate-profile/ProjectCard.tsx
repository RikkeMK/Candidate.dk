import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { CirclePlus } from "lucide-react";

export default function ProjectCard() {
  return (
    <Card className="h-60 overflow-hidden pt-0">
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
