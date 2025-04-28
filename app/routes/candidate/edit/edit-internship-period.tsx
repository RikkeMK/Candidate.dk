import { requireCandidate } from "~/services/auth.server";
import type { Route } from "./+types/edit-internship-period";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { data, Form, useNavigate } from "react-router";
import { Input } from "~/components/ui/input";
import mongoose from "mongoose";
import Candidate from "~/db/models/Candidate";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCandidate(request);

  const candidate = await Candidate.findOne({ userId: user._id }).lean();

  return candidate;
}

export default function EditInternshipPeriod({
  loaderData,
}: Route.ComponentProps) {
  const candidate = loaderData;
  const navigate = useNavigate();
  return (
    <Dialog
      open
      onOpenChange={() => {
        navigate("/my-profile", { preventScrollReset: true });
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Internship Period</DialogTitle>
        </DialogHeader>

        <Form method="post" preventScrollReset>
          <section className="mb-6">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Start Date
            </label>
            <Input
              type="date"
              name="start"
              className="w-full rounded border border-gray-300 p-2"
              defaultValue={
                candidate?.internship?.start
                  ? new Date(candidate.internship.start)
                      .toISOString()
                      .split("T")[0]
                  : ""
              }
            />

            <label className="mt-4 mb-2 block text-sm font-medium text-gray-700">
              End Date
            </label>
            <Input
              type="date"
              name="end"
              className="w-full rounded border border-gray-300 p-2"
              defaultValue={
                candidate?.internship?.end
                  ? new Date(candidate.internship.end)
                      .toISOString()
                      .split("T")[0]
                  : ""
              }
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

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const start = formData.get("start");
  const end = formData.get("end");

  if (!start) {
    return { error: "Start date is required." };
  }

  const user = await requireCandidate(request);

  try {
    await Candidate.updateOne(
      { userId: user._id },
      {
        $set: {
          "internship.start":
            typeof start === "string" ? new Date(start) : null,
          "internship.end": typeof end === "string" ? new Date(end) : null,
        },
      },
    );

    return { success: true };
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return data({ errors: error.errors }, { status: 400 });
    }
  }
}
