import { redirect, useLoaderData } from "react-router";
import type { TimelineItemType } from "~/db/models/Candidate";
import { getUserFromSession } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import TimelineForm from "~/components/candidate-profile/TimelineForm";
import type { Route } from "../+types/candidate";

export async function loader({ request, params }: Route.LoaderArgs) {
  const currentUser = await getUserFromSession(request);
  if (!currentUser) return redirect("/signin");

  const candidate = await Candidate.findOne({ userId: currentUser._id }).lean();
  if (!candidate) throw new Response("Candidate not found", { status: 404 });

  const { id } = params;
  if (!id)
    throw new Response("Timeline event id not provided", { status: 400 });

  const timelineEvent = candidate.timeline.find((e) => e._id.toString() === id);

  if (!timelineEvent)
    throw new Response("Timeline event not found", { status: 404 });

  const isCurrent = !timelineEvent.end;

  return {
    ...timelineEvent,
    _id: timelineEvent._id.toString(),
    isCurrent,
  };
}

export default function EditTimelineEvent() {
  const event = useLoaderData() as TimelineItemType & { isCurrent: boolean };

  return <TimelineForm timelineEvent={event} />;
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
