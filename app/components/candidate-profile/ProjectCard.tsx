import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "../ui/card";

export default function ProjectCard() {
  return (
    <Card className="pt-0 overflow-hidden h-auto">
      <CardContent className="p-0">
        <img
          src="https://placehold.co/600x400"
          alt="Project Image"
          className="w-full h-full object-cover"
        />
      </CardContent>
      <CardHeader>
        <CardTitle>Card Title</CardTitle>
        <CardDescription>Card Description</CardDescription>
      </CardHeader>
    </Card>
  );
}
