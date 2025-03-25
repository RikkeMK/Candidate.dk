import { Badge } from "~/components/ui/badge";

export default function Abilities() {
  return (
    <div className="p-8 bg-gray dark:bg-gray-800 rounded-2xl shadow-md">
      <h2 className="text-2xl">Abilities</h2>
      <p className="mt-2">Skills</p>
      <ul className="flex flex-wrap gap-2">
        <Badge variant="secondary">Frontend development</Badge>
        <Badge variant="secondary">Backend development</Badge>
      </ul>
      <p className="mt-2">Tools & programs</p>
      <ul className="flex flex-wrap gap-2">
        <Badge variant="secondary">Frontend development</Badge>
        <Badge variant="secondary">Backend development</Badge>
      </ul>
      <p className="mt-2">Personal competences</p>
      <ul className="flex flex-wrap gap-2">
        <Badge variant="secondary">Frontend development</Badge>
        <Badge variant="secondary">Backend development</Badge>
      </ul>
    </div>
  );
}
