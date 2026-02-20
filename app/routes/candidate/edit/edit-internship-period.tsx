import { requireCandidate } from "~/services/auth.server";
import { serialize } from "~/lib/serialize.server";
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
import { data, Form, redirect, useNavigate } from "react-router";
import { Input } from "~/components/ui/input";
import mongoose from "mongoose";
import Candidate from "~/db/models/Candidate";
import { useState } from "react";
import { Checkbox } from "~/components/ui/checkbox";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCandidate(request);

  const candidate = await Candidate.findOne({ userId: user._id }).lean();

  return serialize(candidate);
}

export default function EditInternshipPeriod({
  loaderData,
}: Route.ComponentProps) {
  const candidate = loaderData;
  const navigate = useNavigate();

  // State for checkboxes
  const [isInternshipChecked, setIsInternshipChecked] = useState(
    candidate?.internship?.searching || false,
  );
  const [isPartTimeChecked, setIsPartTimeChecked] = useState(
    candidate?.partTime?.searching || false,
  );
  const [isFullTimeChecked, setIsFullTimeChecked] = useState(
    candidate?.fullTime?.searching || false,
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
          <DialogTitle>Edit internship period</DialogTitle>
        </DialogHeader>

        <Form method="post" preventScrollReset>
          <section className="mb-6">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              <Checkbox
                name="internship"
                className="mr-2"
                checked={isInternshipChecked}
                onCheckedChange={(checked) =>
                  setIsInternshipChecked(Boolean(checked))
                }
              />
              Internship
            </label>
            {isInternshipChecked && (
              <>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Start date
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
                  End date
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
              </>
            )}

            <label className="mt-4 mb-2 block text-sm font-medium text-gray-700">
              <Checkbox
                name="partTime"
                className="mr-2"
                checked={isPartTimeChecked}
                onCheckedChange={(checked) =>
                  setIsPartTimeChecked(Boolean(checked))
                }
              />
              Part-time
            </label>

            <label className="mt-4 mb-2 block text-sm font-medium text-gray-700">
              <Checkbox
                name="fullTime"
                className="mr-2"
                checked={isFullTimeChecked}
                onCheckedChange={(checked) =>
                  setIsFullTimeChecked(Boolean(checked))
                }
              />
              Full-time
            </label>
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
  const internship = formData.get("internship") === "on";
  const start = formData.get("start");
  const end = formData.get("end");
  const partTime = formData.get("partTime") === "on";
  const fullTime = formData.get("fullTime") === "on";

  const user = await requireCandidate(request);

  try {
    const updateData: any = {
      "partTime.searching": partTime,
      "fullTime.searching": fullTime,
      "internship.searching": internship,
    };

    if (internship) {
      updateData["internship.start"] =
        typeof start === "string" ? new Date(start) : null;
      updateData["internship.end"] =
        typeof end === "string" ? new Date(end) : null;
    } else {
      updateData["internship.start"] = null;
      updateData["internship.end"] = null;
    }

    await Candidate.updateOne({ userId: user._id }, { $set: updateData });
    return redirect("/my-profile");
  } catch (error) {
    console.log(error);
    if (error instanceof mongoose.Error.ValidationError) {
      return data({ errors: error.errors }, { status: 400 });
    }
  }
}
