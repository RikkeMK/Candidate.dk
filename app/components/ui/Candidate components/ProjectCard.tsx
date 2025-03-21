import {Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter} from "../card";

export default function ProjectCard() {
    return (
      <Card className="pt-0 overflow-hidden">
        <CardContent className="p-0">
          <img
            src="https://placehold.co/400"
            alt="Project Image"
            className="w-full h-full object-cover"
          />
        </CardContent>
        <CardHeader>
          <CardTitle>Card Title</CardTitle>
          <CardDescription>Card Description</CardDescription>
        </CardHeader>
      </Card>
    );};

