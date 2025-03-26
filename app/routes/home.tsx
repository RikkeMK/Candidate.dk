import Skill from "~/db/models/Skill";
import type { Route } from "./+types/home";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Checkbox } from "~/components/ui/checkbox";
import { Input } from "~/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Switch } from "~/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "~/components/ui/carousel";
import { RadioGroup, RadioGroupItem } from "~/components/ui/radio-group";
import Abilities from "~/components/candidate-profile/Abilities";

import { objectIdToString } from "~/lib/objectId";
import CoverImage from "~/components/candidate-profile/CoverImage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export async function loader({}: Route.LoaderArgs) {
  const skills = await Skill.find({}).lean();
  return { skills };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { skills } = loaderData;
  return (
    <div>
      <CoverImage
        src="https://plus.unsplash.com/premium_photo-1680807869780-e0876a6f3cd5?q=80&w=2071&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
        alt="dummy image"
      />
      <h1 className="font-bold text-lg">Skills</h1>
      {skills.map((skill) => (
        <Badge
          variant="default"
          key={objectIdToString(skill._id)}
          className="mr-1 mt-1"
        >
          {skill.title}: {objectIdToString(skill._id)}
        </Badge>
      ))}

      <Button className="mt-2">Click me</Button>

      <Button>Copy Profile URL</Button>
      <Checkbox className="mt-2">Check me</Checkbox>
      <Input variant="default" className="mt-2" placeholder="Type something" />
      <Input variant="search" placeholder="Search..." className="mb-4" />
      <Select>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Theme" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="light">Light</SelectItem>
          <SelectItem value="dark">Dark</SelectItem>
          <SelectItem value="system">System</SelectItem>
        </SelectContent>
      </Select>
      <Switch className="mt-2" />
      <Card>
        <CardHeader>
          <CardTitle>Card Title</CardTitle>
          <CardDescription>Card Description</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Card Content</p>
        </CardContent>
        <CardFooter>
          <p>Card Footer</p>
        </CardFooter>
      </Card>

      <div className="w-10/12 mx-auto">
        <Carousel>
          <CarouselContent>
            <CarouselItem>...1</CarouselItem>
            <CarouselItem>...2</CarouselItem>
            <CarouselItem>...3</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>
      <div>
        <Abilities />
      </div>
    </div>
  );
}
