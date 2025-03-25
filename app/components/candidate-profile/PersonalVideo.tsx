import { Card, CardContent, CardTitle } from "~/components/ui/card";
import { PencilLine, CirclePlus } from "lucide-react";

export default function PersonalVideo() {
  return (
    <>
      {/* Header med redigeringsikon */}
      <div className="flex justify-between items-center font-bold text-lg mb-6">
        <CardTitle>Personal video</CardTitle>
        <PencilLine className="p-1 text-gray-400 fill-gray-400 hover:text-black hover:fill-black cursor-pointer" />
      </div>
      <Card className="p-6 flex justify-center items-center aspect-video">
        {/* Knappen til at tilføje flere video */}
        <div className="flex gap-1 p-1 hover:text-gray-400 text-black cursor-pointer">
          <CirclePlus />
          <p>Answer more get to know me questions</p>
        </div>
      </Card>
    </>
  );
}
