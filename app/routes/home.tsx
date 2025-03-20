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
import { Card } from "~/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "~/components/ui/carousel";
import { RadioGroup, RadioGroupItem } from "~/components/ui/radio-group";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export async function loader({}: Route.LoaderArgs) {
  const skills = await Skill.find({});
  return {
    skills: skills.map((skill) => skill.toObject()),
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { skills } = loaderData;
  return (
    <div>
      <h1 className="font-bold text-lg">Skills</h1>
      {skills.map((skill) => (
        <Badge variant="outline" key={String(skill._id)} className="mr-1 mt-1">
          {skill.title}
        </Badge>
      ))}

      <div className="mt-6 mb-4 max-w-md">
        <RadioGroup defaultValue="interns" layout="segmented" className="h-10">
          <RadioGroupItem value="interns" variant="activefilter">
            Interns
          </RadioGroupItem>
          <RadioGroupItem value="part-time" variant="activefilter">
            Part Time
          </RadioGroupItem>
          <RadioGroupItem value="full-time" variant="activefilter">
            Full Time
          </RadioGroupItem>
        </RadioGroup>
      </div>

      <Button className="mt-2">Click me</Button>
      <Checkbox className="mt-2">Check me</Checkbox>
      <Input
        type="radio"
        variant="radio"
        className="mt-2"
        placeholder="Type something"
      />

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
      <Card className="mt-2">Hello world</Card>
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
    </div>
  );
}
