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
import { Textarea } from "~/components/ui/textarea";
import type { Route } from "../+types/candidate";
import { getUserFromSession } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import mongoose from "mongoose";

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
  actionData,
}: Route.ComponentProps) {
  const navigate = useNavigate();
  const { candidate } = loaderData;

  return (
    <Dialog
      open
      onOpenChange={() => {
        navigate("/my-profile");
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
              defaultValue={candidate.description?.toString()}
              placeholder="Write your introduction here..."
              className="w-full rounded border p-2"
              aria-invalid={actionData?.errors?.description ? "true" : "false"}
            />
            <p className="m-2 text-xs text-red-600">
              {actionData?.errors?.description?.message}
            </p>
          </section>

          {/* --- Seeking --- */}
          <section className="mb-6">
            <h3 className="mb-1 font-semibold">What I'm Looking For</h3>
            <Textarea
              name="seeking"
              placeholder="Write what you're seeking here..."
              defaultValue={candidate.seeking?.toString()}
              aria-invalid={actionData?.errors?.seeking ? "true" : "false"}
              className="w-full rounded border p-2"
            />
            <p className="m-2 text-xs text-red-600">
              {actionData?.errors?.seeking?.message}
            </p>
          </section>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary" type="button">
                Close
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button type="submit">Save</Button>
            </DialogClose>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: Route.ActionArgs) {
  try {
    const formData = await request.formData();
    const description = formData.get("description");
    const seeking = formData.get("seeking");
    const user = await getUserFromSession(request);

    if (!user) {
      return redirect("/signin");
    }

    const candidate = await Candidate.findOne({ userId: user._id });
    if (!candidate) {
      return redirect("/my-profile");
    }

    candidate.description = description as string;
    candidate.seeking = seeking as string;
    await candidate.save();
    return redirect("/my-profile");
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return { errors: error.errors };
    }
  }
}
