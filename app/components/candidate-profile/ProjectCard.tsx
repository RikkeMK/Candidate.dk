import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

export default function ProjectCard() {
  return (
    <Card className="h-auto overflow-hidden pt-0">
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
