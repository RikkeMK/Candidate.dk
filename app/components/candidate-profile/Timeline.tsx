import { Card, CardTitle } from "~/components/ui/card";
import { CirclePlus } from "lucide-react";
import EditButton from "~/components/EditButton";
import { Link } from "react-router";
import TimelineItem from "./TimelineItem";
import type { TimelineItemType } from "../../db/models/Candidate";
import { sortTimelineEvents } from "~/utils/sortTimelineEvents";

interface TimelineProps {
  editable?: boolean;
  timeline: TimelineItemType[];
}

export default function Timeline({
  editable = false,
  timeline,
}: TimelineProps) {
  // Ensure timeline is an array before sorting
  const timelineArray = Array.isArray(timeline) ? timeline : [];
  const sortedTimeline = sortTimelineEvents(timelineArray);

  return (
    <Card className="p-6">
      <div className="mb-2 flex justify-between text-lg font-bold">
        <CardTitle>Experience timeline</CardTitle>
        {editable && (
          <EditButton to="/my-profile/edit-timeline" title="Edit timeline" />
        )}
      </div>

      <div className="flex flex-col gap-4">
        {sortedTimeline.length === 0 ? (
          <p>No timeline events yet.</p>
        ) : (
          sortedTimeline.map((item, index) => (
            <TimelineItem key={index} item={item} />
          ))
        )}
      </div>

      {editable && (
        <Link
          to="edit-timeline"
          className="text-foreground hover:text-blue mt-4 inline-flex items-center gap-1 p-1"
        >
          <CirclePlus /> <span>Add timeline event</span>
        </Link>
      )}
    </Card>
  );
}
