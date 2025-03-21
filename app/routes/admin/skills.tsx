import { Button } from "~/components/ui/button";
import Skill from "~/db/models/Skill";
import { Edit2, Trash } from "lucide-react";

type SkillType = {
  _id: any;
  title: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
};

export async function loader() {
  const skills = await Skill.find();
  return Response.json(skills);
}

export default function Admin({
  loaderData,
}: {
  loaderData: Array<SkillType>;
}) {
  const skills = loaderData;
  console.log(loaderData);
  return (
    <div className="p-6 w-full h-full">
      <div className="flex flex-row place-content-between mb-4">
        <h1 className="font-bold text-xl">Skills</h1>
        <Button>Add Skill</Button>
      </div>
      <div className="flex flex-col gap-2 border-1 border-gray-300 rounded-md shadow-md">
        {skills.map((skill: SkillType) => (
          <div
            key={skill._id}
            className="flex flex-row place-content-between border-b-1 border-gray-300 px-4 py-1 last:border-b-0 items-center"
          >
            <p className="capitalize">{skill.title}</p>
            <div className="flex flex-row gap-2">
              <div>
                <Edit2 className="fill-blue text-blue h-5" />
              </div>
              <div>
                <Trash className="text-destructive h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
