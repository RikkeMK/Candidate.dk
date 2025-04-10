import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "../../../components/ui/dialog";
import {
  NavLink,
  Outlet,
  redirect,
  useLocation,
  useNavigate,
} from "react-router";
import Candidate from "~/db/models/Candidate";
import { getUserFromSession } from "~/services/auth.server";
import type { Route } from "./+types/add-timeline-event";
import type { TimelineItemType } from "~/db/models/Candidate";
import { sortTimelineEvents } from "~/utils/sortTimelineEvents";
import { objectIdToString } from "~/lib/objectId";

export async function loader({ request }: Route.LoaderArgs) {
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }

  // Get the candidate, including the timeline array
  const candidate = await Candidate.findOne(
    { userId: currentUser._id },
    { timeline: 1 },
  ).lean();
  if (!candidate) {
    throw new Response("Candidate not found", { status: 404 });
  }

  // Return the entire timeline array
  return candidate.timeline || [];
}
export default function EditTimeline({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();
  const timeline = (loaderData || []) as TimelineItemType[];
  const sortedTimeline = sortTimelineEvents(timeline);
  const location = useLocation().pathname;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate("/my-profile");
      }}
    >
      <DialogContent className="h-auto max-h-[80%] overflow-y-auto sm:h-auto sm:max-h-screen sm:max-w-[90%] md:max-w-[85%] lg:max-w-3xl">
        <DialogTitle>
          {location.includes("update")
            ? "Edit a timeline event"
            : "Create a timeline event"}
        </DialogTitle>

        <div className="mt-4 flex flex-col gap-6 md:grid md:grid-cols-[1fr_2fr]">
          {/* Timeline events list - will appear on top on mobile */}
          <aside className="text-foreground flex flex-col items-start gap-2 text-sm">
            {sortedTimeline.length === 0 ? (
              <>
                <p>You can add, edit and remove events from your timeline.</p>
                <p>Events you have created will be shown here.</p>
                <p>You can create a maximum of 10 timeline events.</p>
              </>
            ) : (
              sortedTimeline.map((event, index) => {
                return (
                  <NavLink
                    to={`update/${objectIdToString(event._id)}`}
                    key={index}
                    className={({ isActive }) =>
                      "w-full rounded border p-2 " +
                      (isActive
                        ? "bg-blue text-white"
                        : "text-foreground bg-gray-50")
                    }
                  >
                    <p className="text-xs">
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
                  </NavLink>
                );
              })
            )}
            <NavLink
              to=""
              end
              className={({ isActive }) =>
                "w-full rounded border p-2 " +
                (isActive
                  ? "bg-foreground text-white"
                  : "text-foreground bg-gray-50")
              }
            >
              + Add a timeline event
            </NavLink>
          </aside>

          {/* Form section - will appear below the list on mobile */}
          <section>
            <Outlet />
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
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

  // Redirect to your profile page
  return redirect("");
}
