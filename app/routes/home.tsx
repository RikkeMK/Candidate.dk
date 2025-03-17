import Skill from "~/db/models/Skill";
import type { Route } from "./+types/home";
import { Badge } from "~/components/ui/badge";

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
    </div>
  );
}
