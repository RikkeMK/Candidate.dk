import { redirect } from "react-router";
import TimelineForm from "~/components/candidate-profile/TimelineForm";
import Candidate from "~/db/models/Candidate";
import { getUserFromSession } from "~/services/auth.server";
import type { Route } from "./+types/add-timeline-event";

export default function AddTimelineEvent() {
  return <TimelineForm timelineEvent={null} />;
}

export async function action({ request }: Route.ActionArgs) {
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
  const current = formData.get("current") === "true";

  // Convert start/end to Date objects (if not empty)
  const startDate = typeof start === "string" && start ? new Date(start) : null;

  // If current is true, set endDate to null regardless of what was in the end field
  // Otherwise, use the end date from the form (if provided)
  const endDate = current
    ? null
    : typeof end === "string" && end
      ? new Date(end)
      : null;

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

  // TODO: Redirect to the edit page for the new event
  return redirect("/my-profile/edit-timeline");
}
