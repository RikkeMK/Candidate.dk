import { Badge } from "~/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import EditButton from "~/components/EditButton";

export default function Abilities({
  editable,
  candidateId,
}: {
  editable?: boolean;
  candidateId?: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-between">
          <h2>Abilities</h2>
          {editable && <EditButton to="edit/edit-skills" title="Edit skills" />}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <h3>Skills</h3>
        <ul className="flex flex-wrap gap-2">
          <Badge variant="secondary">Frontend development</Badge>
          <Badge variant="secondary">Backend development</Badge>
        </ul>
        <h3 className="mt-2">Tools & programs</h3>
        <ul className="flex flex-wrap gap-2">
          <Badge variant="secondary">Frontend development</Badge>
          <Badge variant="secondary">Backend development</Badge>
        </ul>
        <h3 className="mt-2">Personal competences</h3>
        <ul className="flex flex-wrap gap-2">
          <Badge variant="secondary">Frontend development</Badge>
          <Badge variant="secondary">Backend development</Badge>
        </ul>
      </CardContent>
    </Card>
  );
}
