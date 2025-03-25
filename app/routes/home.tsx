import Skill from "~/db/models/Skill";
import type { Route } from "./+types/home";
import { Badge } from "~/components/ui/badge";
import Timeline from "~//components/ui/Candidate components/Timeline";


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
    <>
<Timeline />
    </>
  );
}
