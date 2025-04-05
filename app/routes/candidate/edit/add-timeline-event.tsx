import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import { Form, redirect, useNavigate } from "react-router";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import Candidate from "~/db/models/Candidate";
import { getUserFromSession } from "~/services/auth.server";
import type { Route } from "./+types/add-timeline-event";
import { useState } from "react";
import { Checkbox } from "../../../components/ui/checkbox";
import type { TimelineItemType } from "~/db/models/Candidate";
import { sortTimelineEvents } from "~/utils/sortTimelineEvents";

export async function loader({ request }: Route.LoaderArgs) {
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }

  // Get the candidate, including the timeline array
  const candidate = await Candidate.findOne({ userId: currentUser._id }).lean();
  if (!candidate) {
    throw new Response("Candidate not found", { status: 404 });
  }

  // Return the entire timeline array
  return candidate.timeline || [];
}

export default function AddTimelineEvent({ loaderData }: Route.ComponentProps) {

  const [isCurrent, setIsCurrent] = useState(false);

  return (
            <Form className="flex w-full flex-col gap-4" method="post">
              {/* Event type */}
              <div className="flex flex-col gap-1">
                <Label>Choose the type of timeline event:</Label>
                <div className="mt-2 flex flex-row gap-2">
                  <label className="flex items-center space-x-2 text-sm">
                    <input
                      type="radio"
                      name="eventtype"
                      value="work"
                      defaultChecked
                    />
                    <span>Work</span>
                  </label>
                  <label className="flex items-center space-x-2 text-sm">
                    <input type="radio" name="eventtype" value="education" />
                    <span>Education</span>
                  </label>
                  <label className="flex items-center space-x-2 text-sm">
                    <input type="radio" name="eventtype" value="volunteer" />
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
                  />
                </div>
              )}

              {/* Buttons */}
              <div className="flex justify-end gap-4">
                <DialogTrigger asChild>
                  <Button type="reset" variant="outline">
                    Cancel
                  </Button>
                </DialogTrigger>
                <Button type="submit">Create Event</Button>
              </div>
            </Form>
  );
}
