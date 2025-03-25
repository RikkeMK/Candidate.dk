import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

export default function IntroductionCard({ seeking, description }: { seeking: string, description: string }) {
  return (
    <Card className="gap-0">
      <CardHeader>
        <CardTitle>Introduction</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm">{description}</p>
        <h3 className="mt-4 text-sm font-bold">What I'm looking for</h3>
        <p className="text-sm">{seeking}</p>
      </CardContent>
    </Card>
  );
}
