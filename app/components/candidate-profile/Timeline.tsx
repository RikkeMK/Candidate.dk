import { Card, CardTitle } from "~/components/ui/card";
import {
  PencilLine,
  CirclePlus,
  HeartHandshake,
  GraduationCap,
  Briefcase,
} from "lucide-react";

export default function Timeline() {
  return (
    <>
      <Card className="p-6">
        <div className="flex justify-between font-bold text-lg mb-2">
          <CardTitle>Experience timeline</CardTitle>
          <PencilLine className="p-1 text-gray-400 hover:text-black" />
        </div>
        <div className="flex gap-4">
          <div className="flex item-center">
            <HeartHandshake className="h-fit self-center"/>
            {/*TODO: Add icons for henholdvis
            EDUCATION/WORK/VOLUNTARY, når vi har database op og kører*/}
          </div>
          <div className="flex flex-col gap-2">
            <p>2021-now</p>
            <p className="font-bold">2021</p>
            <p>Started working on React Router</p>
          </div>
        </div>
        <div className="flex gap-1 p-1 text-gray-400 hover:text-black" >
          <CirclePlus /> <p>Add timeline event</p>
        </div>
      </Card>
    </>
  );
}
