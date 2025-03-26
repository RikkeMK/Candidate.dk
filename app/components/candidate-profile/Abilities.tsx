import { Badge } from "~/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";

export default function Abilities() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Abilities</h2>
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
