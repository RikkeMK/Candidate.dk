import { Card, CardTitle } from "~/components/ui/card";
import { CirclePlus, HeartHandshake } from "lucide-react";
import EditButton from "~/components/EditButton";
import { Link } from "react-router";

interface TimelineItem {
  start?: Date;
  end?: Date;
  eventtype?: string;
  title?: string;
  place?: string;
  description?: string;
}

interface TimelineProps {
  editable?: boolean;
  timeline?: TimelineItem[]; // an array of timeline items
}

export default function Timeline({
  editable = false,
  timeline = [],
}: TimelineProps) {
  return (
    <Card className="p-6">
      <div className="mb-2 flex justify-between text-lg font-bold">
        <CardTitle>Experience timeline</CardTitle>
        {editable && (
          <EditButton
            to="/my-profile/add-timeline-event"
            title="Edit timeline"
          />
        )}
      </div>

      {/* show each timeline event */}
      <div className="flex flex-col gap-4">
        {timeline.length === 0 ? (
          <p>No timeline events yet.</p>
        ) : (
          timeline.map((item, index) => (
            <div key={index} className="flex items-start gap-2">
              <div>
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs">
                  {formatDate(item.start)} -{" "}
                  {item.end ? formatDate(item.end) : "Now"}
                </p>
                <p className="font-bold text-sm">{item.title || "Untitled"}</p>
                <p className="text-sm">{item.place}</p>
                <p className="text-xs">{item.description}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {editable && (
        <Link
          to="add-timeline-event"
          className="text-foreground mt-4 inline-flex items-center gap-1 p-1 hover:text-blue"
        >
          <CirclePlus /> <span>Add timeline event</span>
        </Link>
      )}
    </Card>
  );
}

// Helper function to format date
function formatDate(date?: Date) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
  });
}
