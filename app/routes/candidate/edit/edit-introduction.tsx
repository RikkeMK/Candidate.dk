import { useNavigate, Form, redirect } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import type { Route } from "../+types/candidate";
import { getUserFromSession } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUserFromSession(request);
  if (!user) {
    return redirect("/signin");
  }

  const candidate = await Candidate.findOne({ userId: user._id }).lean();

  if (!candidate) {
    return redirect("/my-profile");
  }
  return { candidate };
}

export default function EditIntroductionDialog({
  loaderData,
}: Route.ComponentProps) {
  const navigate = useNavigate();
  const { candidate } = loaderData;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate("/my-profile");
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Introduction</DialogTitle>
        </DialogHeader>

        <Form method="post">
          {/* --- Introduction --- */}
          <section className="mb-6">
            <h3 className="mb-1 font-semibold">Introduction</h3>
            <Textarea
              name="description"
              defaultValue={candidate.description}
              placeholder="Write your introduction here..."
              className="w-full rounded border p-2"
            />
          </section>

          {/* --- Seeking --- */}
          <section className="mb-6">
            <h3 className="mb-1 font-semibold">What I'm Looking For</h3>
            <Input
              name="seeking"
              defaultValue={candidate.seeking}
              placeholder="What are you seeking?"
              className="w-full rounded border p-2"
            />
          </section>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary" type="button">
                Close
              </Button>
            </DialogClose>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({});
