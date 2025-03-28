import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {Pencil} from 'lucide-react';

export default function IntroductionCard({ seeking, description, editable }: { seeking: string, description: string, editable?: boolean }) {
  return (
    <Card className="gap-0">
      <CardHeader className="flex justify-between mb-2">
        <CardTitle>Introduction</CardTitle>
        {editable && (
          <button>
            <Pencil className="w-4 h-4" />
          </button>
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
