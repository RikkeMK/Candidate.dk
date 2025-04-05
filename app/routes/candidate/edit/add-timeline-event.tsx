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
import { RadioGroup, RadioGroupItem } from "../../../components/ui/radio-group";
import { useState } from "react";
import { Checkbox } from "../../../components/ui/checkbox";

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
  const navigate = useNavigate();

  // The returned timeline is an array of objects
  const timeline = loaderData as Array<{
    start?: string;
    end?: string;
    eventtype?: string;
    title?: string;
    place?: string;
    description?: string;
  }>;

  const [isCurrent, setIsCurrent] = useState(false);

  
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate(-1);
      }}
    >
      <DialogContent className="max-w-3xl">
        <DialogTitle>Create timeline event</DialogTitle>

        <div className="grid grid-cols-[1fr_1fr] gap-6">
          {/* Left Column */}
          <aside className="text-foreground mb-2 flex flex-col items-start gap-2 text-sm">
            {timeline.length === 0 ? (
              <>
                <p>You can add, edit and remove events from your timeline.</p>
                <p>Events you have created will be shown here.</p>
                <p>You can create a maximum of 10 timeline events.</p>
              </>
            ) : (
              timeline.map((event, index) => {
                return (
                  <div
                    key={index}
                    className="w-full rounded border bg-gray-50 p-2"
                  >
                    <p className="text-foreground text-xs">
                      {event.start
                        ? new Date(event.start).toLocaleDateString("en-GB", {
                            month: "short",
                            year: "numeric",
                          })
                        : "No start"}{" "}
                      -{" "}
                      {event.end
                        ? new Date(event.end).toLocaleDateString("en-GB", {
                            month: "short",
                            year: "numeric",
                          })
                        : "now"}
                    </p>
                    <p className="font-bold">{event.title || "Untitled"}</p>
                    <p>{event.place}</p>
                  </div>
                );
              })
            )}
            <button className="w-full rounded border bg-gray-50 p-2">+ Add a timeline event</button>

          </aside>

          {/* Right Column: The Form */}
          <section>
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
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: { request: Request }) {
  // Verify user
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }

  // Find candidate
  const candidate = await Candidate.findOne({ userId: currentUser._id });
  if (!candidate) {
    throw new Response("Candidate not found", { status: 404 });
  }

  // Extract form data
  const formData = await request.formData();
  const start = formData.get("start");
  const end = formData.get("end");
  const eventtype = formData.get("eventtype");
  const title = formData.get("title");
  const place = formData.get("place");
  const description = formData.get("description");

  // Convert start/end to Date objects (if not empty)
  const startDate = typeof start === "string" && start ? new Date(start) : null;
  const endDate = typeof end === "string" && end ? new Date(end) : null;

  // Build new timeline event object
  const newEvent = {
    start: startDate,
    end: endDate,
    eventtype,
    title,
    place,
    description,
  };

  // Push into timeline array & save
  candidate.timeline.push(newEvent);
  await candidate.save();

  // Redirect to your profile page
  return redirect("/my-profile/add-timeline-event");
}
