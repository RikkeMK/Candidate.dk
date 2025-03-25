import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

export default function IntroductionCard() {
  return (
    <Card className="gap-0">
      <CardHeader>
        <CardTitle>Introduction</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm">
          Introduction comes here la la la it is very good and fun and
          interesting
        </p>
        <h3 className="mt-4 text-sm font-bold">What I'm looking for</h3>
        <p className="text-sm">
          What I'm looking for comes here la la la it is very good and fun and
          interesting
        </p>
      </CardContent>
    </Card>
  );
}
