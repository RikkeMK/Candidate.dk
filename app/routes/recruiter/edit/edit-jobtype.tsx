import {
  Form,
  redirect,
  useNavigate,
  useNavigation,
  useLoaderData,
} from "react-router";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "~/components/ui/dialog";
import User from "~/db/models/User";
import Recruiter from "~/db/models/Recruiter";
import { requireRecruiter } from "~/services/auth.server";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import type { Route } from "./+types/edit-jobtype";

type EditJobTypeLoaderData = {
  internship: { searching: boolean; start?: string; end?: string };
  partTime: { searching: boolean };
  fullTime: { searching: boolean };
  workLocation: "remote" | "onsite" | "hybrid";
};

type EditJobTypeActionData =
  | { success: true; message: string }
  | { success: false; message: string };

export async function loader({
  params,
  request,
}: Route.LoaderArgs): Promise<EditJobTypeLoaderData> {
  const { id } = params;
  const user = await requireRecruiter(request);
  const currentUser = await User.findById(user._id);
  if (!currentUser) throw new Error("User not found");

  const recruiter = await Recruiter.findOne({ userId: user._id });
  if (!recruiter) throw new Error("Recruiter not found");

  return {
    internship: {
      searching: recruiter.internship?.searching ?? false,
      start: recruiter.internship?.start?.toISOString(),
      end: recruiter.internship?.end?.toISOString(),
    },
    partTime: {
      searching: recruiter.partTime?.searching ?? false,
    },
    fullTime: {
      searching: recruiter.fullTime?.searching ?? false,
    },
    workLocation: recruiter.workLocation || "onsite", // 👈 tilføjet
    id,
  };
}

export default function EditJobType({
  actionData,
}: {
  actionData?: EditJobTypeActionData;
}) {
  const loaderData = useLoaderData() as EditJobTypeLoaderData;
  const navigate = useNavigate();
  const navigation = useNavigation();

  const [showInternshipDates, setShowInternshipDates] = useState(
    loaderData.internship?.searching ?? false,
  );

  useEffect(() => {
    if (actionData?.success && navigation.state === "idle") {
      toast.success("Job types updated");
      navigate(`/recruiter/${id}`);
    }
    if (actionData?.success === false && navigation.state === "idle") {
      toast.error(
        actionData.message || "Something went wrong – please try again",
      );
    }
  }, [actionData, navigation.state]);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate(`/recruiter/${id}`);
      }}
    >
      <DialogContent className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg bg-white p-6 shadow-lg dark:bg-gray-900">
        <DialogTitle>What type of candidate are you looking for?</DialogTitle>
        <Form method="post" className="space-y-6">
          <Card className="space-y-6 p-6">
            <div className="space-y-4">
              <Label>
                <input
                  type="checkbox"
                  name="fullTimeSearching"
                  defaultChecked={loaderData.fullTime?.searching}
                />{" "}
                Full-time
              </Label>

              <Label>
                <input
                  type="checkbox"
                  name="partTimeSearching"
                  defaultChecked={loaderData.partTime?.searching}
                />{" "}
                Part-time
              </Label>

              <Label>
                <input
                  type="checkbox"
                  name="internshipSearching"
                  defaultChecked={loaderData.internship?.searching}
                  onChange={(e) => setShowInternshipDates(e.target.checked)}
                />{" "}
                Internship
              </Label>

              {showInternshipDates && (
                <div className="ml-6 space-y-4">
                  <p className="text-grey text-xs">Maximum 20 weeks</p>
                  <Label htmlFor="internshipStart">Start date</Label>
                  <Input
                    type="date"
                    name="internshipStart"
                    id="internshipStart"
                    defaultValue={loaderData.internship?.start?.slice(0, 10)}
                  />

                  <Label htmlFor="internshipEnd">End date</Label>
                  <Input
                    type="date"
                    name="internshipEnd"
                    id="internshipEnd"
                    defaultValue={loaderData.internship?.end?.slice(0, 10)}
                  />
                </div>
              )}

              <Label htmlFor="workLocation">Preferred work setup</Label>

              <select
                name="workLocation"
                id="workLocation"
                defaultValue={loaderData.workLocation}
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm dark:bg-gray-800 dark:text-white"
              >
                <option value="onsite">Onsite</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
          </Card>

          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ request }: Route.ActionArgs) {
  try {
    const currentUser = await requireRecruiter(request);
    if (!currentUser) return redirect("/signin");

    const formData = await request.formData();

    const fullTime = formData.get("fullTimeSearching") === "on";
    const partTime = formData.get("partTimeSearching") === "on";
    const internship = formData.get("internshipSearching") === "on";
    const workLocation = formData.get("workLocation") || "onsite";

    const internshipStart = internship
      ? new Date(formData.get("internshipStart") || "")
      : null;
    const internshipEnd = internship
      ? new Date(formData.get("internshipEnd") || "")
      : null;

    // Check that the start date is not after the end date
    if (internshipStart > internshipEnd) {
      return {
        success: false,
        message: "Start date cannot be after end date.",
      };
    }

    if (internship && internshipStart && internshipEnd) {
      const weeks =
        (internshipEnd.getTime() - internshipStart.getTime()) /
        (1000 * 60 * 60 * 24 * 7);
      if (weeks > 20) {
        return {
          success: false,
          message: "Internship period cannot exceed 20 weeks.",
        };
      }
    }

    await Recruiter.updateOne(
      { userId: currentUser._id },
      {
        $set: {
          fullTime: { searching: fullTime },
          partTime: { searching: partTime },
          internship: {
            searching: internship,
            start: internshipStart,
            end: internshipEnd,
          },
          workLocation,
        },
      },
    );

    return { success: true, message: "Job types updated" };
  } catch (error) {
    console.error("❌ JobType ACTION ERROR", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return { success: false, message };
  }
}
