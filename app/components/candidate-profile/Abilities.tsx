import { Badge } from "~/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";

export default function Abilities() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Abilities</CardTitle>
      </CardHeader>
      <CardContent>
        <p>Skills</p>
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
      </CardContent>
    </Card>
  );
}
