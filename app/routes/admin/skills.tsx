import { Button } from "~/components/ui/button";

const skills = [
  "figure skating",
  "tomfoolery",
  "padel",
  "bouldering",
  "singing",
  "dancing",
  "rapping",
];

export async function loader() {
  return Response.json(skills);
}

export default function Admin({ loaderData }: { loaderData: Array<any> }) {
  const data = loaderData;
  return (
    <div className="p-6 w-full h-full">
      <div className="flex flex-row place-content-between mb-4">
        <h1 className="font-bold text-xl">Skills</h1>
        <Button>Add Skill</Button>
      </div>
      <div className="flex flex-col gap-2 border-1 border-gray-300 rounded-md shadow-md">
        {data.map((skill) => (
          <div
            key={skill}
            className="flex flex-row place-content-between border-b-1 border-gray-300 px-4 py-1 last:border-b-0 items-center"
          >
            <p className="capitalize">{skill}</p>
            <div className="flex flex-row gap-2">
              <Button>Edit</Button>
              <Button>Delete</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
