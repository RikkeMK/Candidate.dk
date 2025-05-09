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
import { requireCandidate } from "~/services/auth.server";
import type { Route } from "./+types/add-timeline-event";
import type { TimelineItemType } from "~/db/models/Candidate";
import { sortTimelineEvents } from "~/utils/sortTimelineEvents";
import { objectIdToString } from "~/lib/objectId";
import Heading3 from "~/components/Heading3";

export async function loader({ request }: Route.LoaderArgs) {
  const currentUser = await requireCandidate(request);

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
      onOpenChange={() => {
        navigate("/my-profile", { preventScrollReset: true });
      }}
    >
      <DialogContent className="h-auto max-h-screen max-w-[90%] overflow-y-auto md:max-h-[80%] md:max-w-[85%] lg:max-w-3xl">
        <div className="mt-4 flex flex-col gap-6 md:grid md:grid-cols-[1fr_2fr]">
          <DialogTitle className="mx-auto md:col-start-2 md:mx-0">
            {location.includes("update")
              ? "Edit a timeline event"
              : "Add a timeline event"}
          </DialogTitle>

          {/* Timeline events list - will appear on top on mobile */}
          <aside className="text-foreground bg-accent flex flex-col items-start gap-2 rounded-lg p-4 text-sm md:row-start-2">
            {sortedTimeline.length === 0 ? (
              <>
                <Heading3 className="font-medium" title="Current timeline" />
                <p>You can add, edit and remove events from your timeline.</p>
                <p>Events you have created will be shown here.</p>
                <p>You can create a maximum of 10 timeline events.</p>
              </>
            ) : (
              <>
                <Heading3 className="font-medium" title="Current timeline" />
                <p>Click on an event to edit it.</p>
                {sortedTimeline.map((event, index) => {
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
                })}
              </>
            )}
            {/* Show the "+ Add a timeline event" link only when updating an existing event */}
            {location.includes("update") && (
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
            )}
          </aside>

          {/* Form section - will appear below the list on mobile */}
          <section className="md:col-start-2 md:row-start-2">
            <Outlet />
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
