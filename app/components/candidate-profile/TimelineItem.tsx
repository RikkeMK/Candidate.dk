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

  // Helper function to get the icon based on event type
    function getIcon() {
      switch (item.eventtype) {
        case "volunteer":
          return <HeartHandshake className="h-5 w-5" />;
        case "education":
          return <GraduationCap className="h-5 w-5" />;
        case "work":
          return <BriefcaseBusiness className="h-5 w-5" />;
        default:
          return null; // or a default icon
      }
    }

  return (
    <div className="flex items-start gap-2">
      <div>
        {getIcon()}
      </div>
      <div>
        <p className="text-xs">
            //is this really necessary, typescript?
          {item.start ? formatDate(item.start) : ""} - {item.end ? formatDate(item.end) : "Now"}
        </p>
        <p className="text-sm font-bold">{item.title || "Untitled"}</p>
        <p className="text-sm">{item.place}</p>
        <p className="text-xs">{item.description}</p>
      </div>
    </div>
  );
}
