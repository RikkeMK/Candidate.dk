import { HeartHandshake, GraduationCap, BriefcaseBusiness } from "lucide-react";
import type {TimelineItemType } from "../../db/models/Candidate";

interface TimelineItemProps {
  item: TimelineItemType; 
}

export default function TimelineItem({ item }: TimelineItemProps) {

  // Helper function to format date
  function formatDate(date?: Date) {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-GB", {
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="flex items-start gap-2">
      <div>
        <HeartHandshake className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs">
          {formatDate(item.start)} - {item.end ? formatDate(item.end) : "Now"}
        </p>
        <p className="text-sm font-bold">{item.title || "Untitled"}</p>
        <p className="text-sm">{item.place}</p>
        <p className="text-xs">{item.description}</p>
      </div>
    </div>
  );
}
