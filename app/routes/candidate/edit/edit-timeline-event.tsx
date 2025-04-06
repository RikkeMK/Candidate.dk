import { DialogTrigger } from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import { Form, Navigate, redirect, useNavigate } from "react-router";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import Candidate, { type TimelineItemType } from "~/db/models/Candidate";
import { getUserFromSession } from "~/services/auth.server";
import type { Route } from "./+types/add-timeline-event";
import { useState } from "react";
import { Checkbox } from "../../../components/ui/checkbox";

//////////////////////////////////////////////////////////////

// It works but I don't like it
// Need to find a better way to handle ObjectId conversion and fix types

//////////////////////////////////////////////////////////////

export async function loader({ request, params }: Route.LoaderArgs) {
  const currentUser = await getUserFromSession(request);
  if (!currentUser) return redirect("/signin");

  // Get candidate with timeline array using lean()
  const candidate = await Candidate.findOne({ userId: currentUser._id }).lean();
  if (!candidate) {
    throw new Response("Candidate not found", { status: 404 });
  }

  const { id } = params;
  if (!id) {
    throw new Response("Timeline event id not provided", { status: 400 });
  }

  // Find the timeline event by comparing _id as strings
  const timelineEvent = (candidate.timeline || []).find(
    (e: any) => e._id.toString() === id,
  );

  if (!timelineEvent) {
    throw new Response("Timeline event not found", { status: 404 });
  }

  // Return the event with _id converted to a string
  return { ...timelineEvent, _id: timelineEvent._id.toString() };
}

export default function EditTimelineEvent({
  loaderData,
}: Route.ComponentProps & { loaderData: { _id: string; [key: string]: any } }) {
  const navigate = useNavigate();
  const [isCurrent, setIsCurrent] = useState(false);
  const timeline = loaderData;

  return (
    <Form
      className="flex w-full flex-col gap-4"
      method="post"
      key={timeline._id}
    >
      <input type="hidden" name="id" value={timeline._id} />

      {/* Event type */}
      <div className="flex flex-col gap-1">
        <Label>Choose the type of timeline event:</Label>
        <div className="mt-2 flex flex-row gap-2">
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="radio"
              name="eventtype"
              value="work"
              defaultChecked={timeline.eventtype === "work"}
              className="accent-blue"
            />
            <span>Work</span>
          </label>
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="radio"
              name="eventtype"
              value="education"
              defaultChecked={timeline.eventtype === "education"}
              className="accent-blue"
            />
            <span>Education</span>
          </label>
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="radio"
              name="eventtype"
              value="volunteer"
              defaultChecked={timeline.eventtype === "volunteer"}
              className="accent-blue"
            />
            <span>Volunteer</span>
          </label>
        </div>
      </div>

      {/* Title */}
      <div>
        <Label htmlFor="title">Title:</Label>
        <Input
          type="text"
          id="title"
          name="title"
          placeholder="Job title, degree, position"
          defaultValue={timeline.title || ""}
          maxLength={50}
          className="mt-2 w-full"
        />
      </div>

      {/* Place */}
      <div>
        <Label htmlFor="place">Place</Label>
        <Input
          type="text"
          id="place"
          name="place"
          placeholder="Company name, school, organisation"
          defaultValue={timeline.place || ""}
          maxLength={50}
          className="mt-2 w-full"
        />
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          name="description"
          placeholder="Brief overview, responsibilities, etc."
          maxLength={200}
          defaultValue={timeline.description || ""}
          rows={4}
          className="mt-2 w-full rounded border p-1 text-sm"
        />
      </div>

      {/* Start date */}
      <div>
        <Label htmlFor="start">Start date</Label>
        <Input
          type="date"
          id="start"
          name="start"
          className="mt-2 w-full"
          defaultValue={
            timeline.start
              ? new Date(timeline.start).toISOString().slice(0, 10)
              : ""
          }
        />

        {/* Checkbox: current position */}
        <div className="mt-2 flex items-center gap-2">
          <Checkbox
            id="current"
            // By default, if checked, Radix sets "checked" to true/false
            checked={isCurrent}
            onCheckedChange={(val) => setIsCurrent(!!val)}
            name="current" // so the server receives "on" or "off"
          />
          <Label htmlFor="current">Current position</Label>
        </div>
      </div>

      {/* End date */}

      {/* End date: only show if NOT current */}
      {!isCurrent && (
        <div>
          <Label htmlFor="end">End date</Label>
          <Input
            type="date"
            id="end"
            name="end"
            className="mt-2 w-full"
            defaultValue={
              timeline.end
                ? new Date(timeline.end).toISOString().slice(0, 10)
                : ""
            }
          />
        </div>
      )}

      {/* Buttons */}
      <div className="flex justify-end gap-4">
        <DialogTrigger asChild>
          <Button
            type="reset"
            variant="outline"
            onClick={() => navigate("/my-profile")}
          >
            Cancel
          </Button>
        </DialogTrigger>
        <Button type="submit">Edit timeline event</Button>
      </div>
    </Form>
  );
}

export async function action({ request }: { request: Request }) {
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }

  const formData = await request.formData();
  const id = formData.get("id");
  const eventtype = formData.get("eventtype");
  const title = formData.get("title");
  const place = formData.get("place");
  const description = formData.get("description");
  const start = formData.get("start");
  const end = formData.get("end");
  const current = formData.get("current"); // if provided

  const startDate = typeof start === "string" && start ? new Date(start) : null;
  const endDate = typeof end === "string" && end ? new Date(end) : null;

  console.log("formData", formData);

  // Update the timeline event using the positional operator
  const updatedCandidate = await Candidate.findOneAndUpdate(
    { userId: currentUser._id, "timeline._id": id },
    {
      $set: {
        "timeline.$.eventtype": eventtype,
        "timeline.$.title": title,
        "timeline.$.place": place,
        "timeline.$.description": description,
        "timeline.$.start": startDate,
        "timeline.$.end": current ? null : endDate,
      },
    },
    { new: true },
  );

  if (!updatedCandidate) {
    throw new Response("Candidate or timeline event not found", {
      status: 404,
    });
  }

  return redirect("/my-profile/edit-timeline");
}
