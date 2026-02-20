import { useNavigate, Form, redirect, data } from "react-router";
import { useState } from "react";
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
import { requireCandidate } from "~/services/auth.server";
import { serialize } from "~/lib/serialize.server";
import Candidate from "~/db/models/Candidate";
import mongoose from "mongoose";
import { ScrollArea } from "~/components/ui/scroll-area";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCandidate(request);

  const candidate = await Candidate.findOne({ userId: user._id }).lean();

  if (!candidate) {
    return redirect("/my-profile");
  }
  return serialize({ candidate });
}

export default function EditIntroductionDialog({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const navigate = useNavigate();
  const { candidate } = loaderData;
  const [descriptionCount, setDescriptionCount] = useState(
    candidate.description?.toString().length || 0,
  );
  const [seekingCount, setSeekingCount] = useState(
    candidate.seeking?.toString().length || 0,
  );

  return (
    <Dialog
      open
      onOpenChange={() => {
        navigate("/my-profile", { preventScrollReset: true });
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit introduction</DialogTitle>
        </DialogHeader>

        <ScrollArea className="h-[500px] w-full sm:h-[calc(80vh-200px)]">
          <Form method="post">
            {/* --- Introduction --- */}
            <section className="mb-6">
              <h3 className="mb-1 font-semibold">Introduction</h3>
              <ul className="my-4 list-inside list-disc space-y-1 text-sm text-gray-500">
                <li>Say who you are and what you’re great at.</li>
                <li>
                  Share what you love doing and the skills you use every day.
                </li>
                <li>
                  A good overview helps recruiters see why they should reach
                  out.
                </li>
              </ul>
              <Textarea
                name="description"
                defaultValue={candidate.description?.toString()}
                placeholder="Write your introduction here..."
                className="w-full rounded border p-2"
                maxLength={500}
                onChange={(e) => setDescriptionCount(e.target.value.length)}
                aria-invalid={
                  actionData?.errors?.description ? "true" : "false"
                }
              />
              <div className="mt-1 flex justify-end">
                <p
                  className={`text-xs ${
                    descriptionCount >= 500 ? "text-red-600" : "text-gray-500"
                  }`}
                >
                  {descriptionCount}/500
                </p>
              </div>
              <p className="m-2 text-xs text-red-600">
                {actionData?.errors?.description?.message}
              </p>
            </section>

            {/* --- Seeking --- */}
            <section className="mb-6">
              <h3 className="mb-1 font-semibold">What I'm looking for</h3>
              <ul className="my-4 list-inside list-disc space-y-1 text-sm text-gray-500">
                <li>Tell us the kind of job or internship you want.</li>
                <li>Mention the tools you enjoy using.</li>
                <li>
                  Describe your ideal team style to help match you with the
                  right roles.
                </li>
              </ul>
              <Textarea
                name="seeking"
                placeholder="Write what you're seeking here..."
                defaultValue={candidate.seeking?.toString()}
                maxLength={500}
                onChange={(e) => setSeekingCount(e.target.value.length)}
                aria-invalid={actionData?.errors?.seeking ? "true" : "false"}
                className="w-full rounded border p-2"
              />
              <div className="mt-1 flex justify-end">
                <p
                  className={`text-xs ${
                    seekingCount >= 500 ? "text-red-600" : "text-gray-500"
                  }`}
                >
                  {seekingCount}/500
                </p>
              </div>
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
              <Button type="submit">Save</Button>´{" "}
            </DialogFooter>
          </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireCandidate(request);
  try {
    const formData = await request.formData();
    const description = formData.get("description");
    const seeking = formData.get("seeking");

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
      return data({ errors: error.errors }, { status: 400 });
    }
  }
}
