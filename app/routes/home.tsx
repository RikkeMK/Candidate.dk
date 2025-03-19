import Skill from "~/db/models/Skill";
import type { Route } from "./+types/home";
import { Badge } from "~/components/ui/badge";
import { objectIdToString } from "~/lib/objectId";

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
      <h1 className="font-bold text-lg">Skills</h1>
      {skills.map((skill) => (
        <Badge
          variant="outline"
          key={objectIdToString(skill._id)}
          className="mr-1 mt-1"
        >
          {skill.title}: {objectIdToString(skill._id)}
        </Badge>
      ))}
    </div>
  );
}
