import { redirect, useLoaderData } from "react-router";
import type { TimelineItemType } from "~/db/models/Candidate";
import { getUserFromSession } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import TimelineForm from "~/components/candidate-profile/TimelineForm";
import type { Route } from "../+types/candidate";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Form } from "react-router";
import { useState } from "react";
import { objectIdToString } from "~/lib/objectId";

export async function loader({ request, params }: Route.LoaderArgs) {
  const currentUser = await getUserFromSession(request);
  if (!currentUser) return redirect("/signin");

  const candidate = await Candidate.findOne({ userId: currentUser._id });
  if (!candidate) throw new Response("Candidate not found", { status: 404 });

  const { id } = params;
  const timelineEvent = candidate.timeline.id(id);
  if (!timelineEvent)
    throw new Response("Timeline event not found", { status: 404 });

  // Convert the timeline event to a plain object and convert the _id to string
  const eventData = timelineEvent.toObject();
  return {
    ...eventData,
    _id: objectIdToString(eventData._id),
    isCurrent: !timelineEvent.end,
  };
}

export default function EditTimelineEvent() {
  const event = useLoaderData() as TimelineItemType & { isCurrent: boolean };
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  return (
    <>
      <TimelineForm
        timelineEvent={event}
        onDelete={() => setShowDeleteConfirm(true)}
      />

      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogTitle>Delete timeline event</DialogTitle>
          <p>
            Are you sure you want to delete this timeline event? This action
            cannot be undone.
          </p>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary" type="button">
                Cancel
              </Button>
            </DialogClose>
            <Form method="post">
              <input
                type="hidden"
                name="id"
                value={objectIdToString(event._id)}
              />
              <input type="hidden" name="formAction" value="delete" />
              <Button type="submit" variant="destructive">
                Delete
              </Button>
            </Form>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export async function action({ request }: { request: Request }) {
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }

  const formData = await request.formData();
  const id = formData.get("id");
  const action = formData.get("formAction");

  // Handle delete action
  if (action === "delete") {
    if (!id) {
      throw new Response("Timeline event id not provided", { status: 400 });
    }

    const updatedCandidate = await Candidate.findOneAndUpdate(
      { userId: currentUser._id },
      { $pull: { timeline: { _id: id } } },
      { new: true },
    );

    if (!updatedCandidate) {
      throw new Response("Candidate or timeline event not found", {
        status: 404,
      });
    }

    return redirect("/my-profile/edit-timeline");
  }

  // Handle update action
  const eventtype = formData.get("eventtype");
  const title = formData.get("title");
  const place = formData.get("place");
  const description = formData.get("description");
  const start = formData.get("start");
  const end = formData.get("end");
  const current = formData.get("current"); // if provided

  const startDate = typeof start === "string" && start ? new Date(start) : null;
  const endDate = typeof end === "string" && end ? new Date(end) : null;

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
