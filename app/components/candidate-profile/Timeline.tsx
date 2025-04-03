import { Card, CardTitle } from "~/components/ui/card";
import {
  CirclePlus,
  HeartHandshake,
  GraduationCap,
  Briefcase,
} from "lucide-react";
import EditButton from "~/components/EditButton";
import {Link} from "react-router"

interface TimelineProps {
  editable?: boolean;
}

export default function Timeline({ editable = false }: TimelineProps) {
  return (
    <>
      <Card className="p-6">
        <div className="mb-2 flex justify-between text-lg font-bold">
          <CardTitle>Experience timeline</CardTitle>
          {editable && <EditButton to="/my-profile/add-timeline-event" title="Edit timeline" />}
        </div>
        <div className="flex gap-4">
          <div className="flex items-center">
            <HeartHandshake className="h-fit self-center" />
            {/*TODO: Add icons for henholdvis
            EDUCATION/WORK/VOLUNTARY, når vi har database op og kører*/}
          </div>
          <div className="flex flex-col gap-2">
            <p>2021-now</p>
            <p className="font-bold">2021</p>
            <p>Started working on React Router</p>
          </div>
        </div>
        {editable && (
          <Link to="add-timeline-event" className="flex gap-1 p-1 text-foreground hover:text-blue">
            <CirclePlus /> <p>Add timeline event</p>
          </Link>

        )}
      </Card>
    </>
  );
}
