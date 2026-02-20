import { Label } from "../ui/label";
import { Form } from "react-router";
import { Input } from "../ui/input";
import { Checkbox } from "../ui/checkbox";
import { Button } from "../ui/button";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import type { TimelineItemType } from "~/db/models/Candidate";
import { objectIdToString } from "~/lib/objectId";
import { Textarea } from "../ui/textarea";

// Make the timeline prop optional
interface TimelineFormProps {
  timelineEvent?: (TimelineItemType & { isCurrent?: boolean }) | null;
  onDelete?: () => void;
}

export default function TimelineForm({
  timelineEvent,
  onDelete,
}: TimelineFormProps) {
  const [isCurrent, setIsCurrent] = useState(timelineEvent?.isCurrent || false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsCurrent(timelineEvent?.isCurrent || false);
  }, [timelineEvent]);

  const eventData = timelineEvent || ({} as Partial<TimelineItemType>);

  return (
    <Form
      className="flex w-full flex-col gap-6"
      method="post"
      key={eventData._id ? objectIdToString(eventData._id) : "new"}
    >
      {/* Render hidden id only in edit mode */}
      {eventData._id && (
        <input
          type="hidden"
          name="id"
          value={objectIdToString(eventData._id)}
        />
      )}

      {/* Event type */}
      <div className="flex flex-col gap-1">
        <Label className="text-md">Choose the type of timeline event:</Label>
        <div className="mt-2 flex flex-row gap-2">
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="radio"
              name="eventtype"
              value="work"
              defaultChecked={
                eventData.eventtype ? eventData.eventtype === "work" : true
              }
              className="accent-blue"
            />
            <span>Work</span>
          </label>
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="radio"
              name="eventtype"
              value="education"
              defaultChecked={eventData.eventtype === "education"}
              className="accent-blue"
            />
            <span>Education</span>
          </label>
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="radio"
              name="eventtype"
              value="volunteer"
              defaultChecked={eventData.eventtype === "volunteer"}
              className="accent-blue"
            />
            <span>Volunteer</span>
          </label>
        </div>
      </div>

      {/* Title */}
      <div>
        <Label htmlFor="title" className="text-md">
          Title:
        </Label>
        <Input
          type="text"
          id="title"
          name="title"
          placeholder="Job title, degree, position"
          maxLength={50}
          className="mt-2 w-full"
          defaultValue={eventData.title || ""}
        />
      </div>

      {/* Place */}
      <div>
        <Label htmlFor="place" className="text-md">
          Place:
        </Label>
        <Input
          type="text"
          id="place"
          name="place"
          placeholder="Company name, school, organisation"
          maxLength={50}
          className="mt-2 w-full"
          defaultValue={eventData.place || ""}
        />
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="description" className="text-md">
          Description:
        </Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Brief overview, responsibilities, etc."
          maxLength={200}
          rows={4}
          className="mt-2 w-full rounded border p-1 text-sm"
          defaultValue={eventData.description || ""}
        />
      </div>

      {/* Start date */}
      <div>
        <Label htmlFor="start" className="text-md">
          Start date:
        </Label>
        <Input
          type="date"
          id="start"
          name="start"
          className="mt-2 w-full"
          defaultValue={
            eventData.start
              ? new Date(eventData.start).toISOString().slice(0, 10)
              : ""
          }
        />
        <div className="mt-2 flex items-center gap-2">
          <Checkbox
            id="current"
            name="current"
            checked={isCurrent}
            onCheckedChange={(val) => setIsCurrent(!!val)}
          />
          <Label htmlFor="current" className="text-sm">
            Current position
          </Label>
        </div>
      </div>

      {/* End date (only show if not current) */}
      {!isCurrent && (
        <div>
          <Label htmlFor="end" className="text-md">
            End date:
          </Label>
          <Input
            type="date"
            id="end"
            name="end"
            className="mt-2 w-full"
            defaultValue={
              eventData.end
                ? new Date(eventData.end).toISOString().slice(0, 10)
                : ""
            }
          />
        </div>
      )}

      {/* Buttons */}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/my-profile", { preventScrollReset: true })}
        >
          Cancel
        </Button>
        {eventData._id && onDelete && (
          <Button type="button" variant="destructive" onClick={onDelete}>
            Delete Event
          </Button>
        )}

        <Button type="submit">
          {eventData._id ? "Save Changes" : "Create Event"}
        </Button>
      </div>
    </Form>
  );
}
