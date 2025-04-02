import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import EditButton from "~/components/EditButton";

export default function IntroductionCard({
  seeking,
  description,
  editable,
}: {
  seeking: string;
  description: string;
  editable?: boolean;
}) {
  return (
    <Card className="gap-0">
      <CardHeader className="mb-2 flex justify-between">
        <CardTitle>Introduction</CardTitle>
        {editable && (
          <EditButton to="/edit/introduction" title="Edit introduction" />
        )}
      </CardHeader>
      <CardContent>
        <p className="text-sm">{description}</p>
        <h3 className="mt-4 text-sm font-bold">What I'm looking for</h3>
        <p className="text-sm">{seeking}</p>
      </CardContent>
    </Card>
  );
}
