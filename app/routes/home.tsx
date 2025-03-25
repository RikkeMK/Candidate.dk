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

import { objectIdToString } from "~/lib/objectId";

import PersonalVideo from "~/components/candidate-profile/PersonalVideo";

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
  return <PersonalVideo />;
}
