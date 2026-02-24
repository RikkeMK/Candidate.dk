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
import { data, Form, redirect, useNavigate } from "react-router";
import mongoose from "mongoose";
import Candidate from "~/db/models/Candidate";
import { useState } from "react";
import { Checkbox } from "~/components/ui/checkbox";
import type { DateRange } from "react-day-picker";
import { DateRangePicker } from "~/components/ui/date-range-picker";
import { Label } from "~/components/ui/label";

type OptionalDateRange = DateRange | undefined;

type InternshipPeriodActionErrors = {
  internshipRange?: { message: string };
};

type InternshipPeriodActionData = {
  errors?: InternshipPeriodActionErrors;
};

type SubmittedDateRange = {
  start: string;
  end: string;
};

export function parseOptionalDate(
  value: Date | string | null | undefined,
): Date | undefined {
  if (!value) return undefined;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;

  // Return a Date object that represents the date at UTC midnight.
  // This ensures consistent display across timezones for date-only values.
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      0,
      0,
      0,
      0,
    ),
  );
}

export function getInitialDateRange(
  startValue: Date | string | null | undefined,
  endValue: Date | string | null | undefined,
): OptionalDateRange {
  const start = parseOptionalDate(startValue);
  const end = parseOptionalDate(endValue);

  if (!start && !end) return undefined;
  if (!start || !end) return undefined;

  return {
    from: start,
    to: end,
  };
}

export function parseTimestampToDate(input: string): Date | null {
  if (!input) return null;

  const value = Number(input);
  if (Number.isNaN(value)) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date;
}

export function getSubmittedDateRange(
  enabled: boolean,
  range: OptionalDateRange,
): SubmittedDateRange {
  if (!enabled) {
    return { start: "", end: "" };
  }

  // Normalize dates to UTC midnight to avoid timezone issues.
  // This ensures that a date selected in any timezone is stored consistently.
  const normalizeToUTC = (date: Date): number => {
    return Date.UTC(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      0,
      0,
      0,
      0,
    );
  };

  return {
    start: range?.from ? String(normalizeToUTC(range.from)) : "",
    end: range?.to ? String(normalizeToUTC(range.to)) : "",
  };
}

export function getInternshipRangeErrorMessage(
  actionData: InternshipPeriodActionData | undefined,
): string | undefined {
  return actionData?.errors?.internshipRange?.message;
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCandidate(request);

  const candidate = await Candidate.findOne({ userId: user._id }).lean();

  return candidate;
}

export default function EditInternshipPeriod({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const candidate = loaderData;
  const navigate = useNavigate();
  const initialRange = getInitialDateRange(
    candidate?.internship?.start,
    candidate?.internship?.end,
  );
  const internshipRangeErrorMessage = getInternshipRangeErrorMessage(
    actionData as InternshipPeriodActionData | undefined,
  );

  const [isInternshipEnabled, setIsInternshipEnabled] = useState(
    candidate?.internship?.searching ?? false,
  );
  const [internshipRange, setInternshipRange] =
    useState<OptionalDateRange>(initialRange);

  // Convert dates to UTC-normalized timestamps for timezone-independent storage.
  const { start: submittedStartDate, end: submittedEndDate } =
    getSubmittedDateRange(isInternshipEnabled, internshipRange);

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
            <label className="text-md mb-2 block font-medium text-gray-700">
              <Checkbox
                id="internship"
                name="internship"
                checked={isInternshipEnabled}
                onCheckedChange={(checked) =>
                  setIsInternshipEnabled(Boolean(checked))
                }
              />
              <Label htmlFor="internship">Internship</Label>
            </div>

            {isInternshipEnabled && (
              <div className="mt-3 space-y-2">
                <Label htmlFor="date-range">Internship period</Label>
                <DateRangePicker
                  value={internshipRange}
                  onChange={setInternshipRange}
                  numberOfMonths={1}
                  placeholder="Pick internship period"
                />

                {internshipRangeErrorMessage && (
                  <p className="text-sm text-red-600">
                    {internshipRangeErrorMessage}
                  </p>
                )}
              </div>
            )}

            <label className="text-md mt-4 mb-2 block font-medium text-gray-700">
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

            <label className="text-md mt-4 mb-2 block font-medium text-gray-700">
              <Checkbox
                id="partTime"
                name="partTime"
                defaultChecked={candidate?.partTime?.searching ?? false}
              />
              <Label htmlFor="partTime">Part-time</Label>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <Checkbox
                id="fullTime"
                name="fullTime"
                defaultChecked={candidate?.fullTime?.searching ?? false}
              />
              <Label htmlFor="fullTime">Full-time</Label>
            </div>
          </section>
          <DialogFooter className="flex gap-2">
            <DialogClose asChild>
              <Button variant="outline" type="button">
                Cancel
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
  const wantsInternship = formData.get("internship") === "on";
  const internshipStartInput = String(formData.get("start") ?? "").trim();
  const internshipEndInput = String(formData.get("end") ?? "").trim();
  const wantsPartTime = formData.get("partTime") === "on";
  const wantsFullTime = formData.get("fullTime") === "on";
  const user = await requireCandidate(request);
  const internshipStart = wantsInternship
    ? parseTimestampToDate(internshipStartInput)
    : null;
  const internshipEnd = wantsInternship
    ? parseTimestampToDate(internshipEndInput)
    : null;

  if (wantsInternship && (!internshipStart || !internshipEnd)) {
    return data(
      {
        errors: {
          internshipRange: {
            message: "Please choose a start and end date for internship.",
          },
        },
      },
      { status: 400 },
    );
  }

  if (
    wantsInternship &&
    internshipStart &&
    internshipEnd &&
    internshipStart > internshipEnd
  ) {
    return data(
      {
        errors: {
          internshipRange: {
            message:
              "Internship start date must be before or the same as the end date.",
          },
        },
      },
      { status: 400 },
    );
  }
  try {
    const update = {
      "partTime.searching": wantsPartTime,
      "fullTime.searching": wantsFullTime,
      "internship.searching": wantsInternship,
      "internship.start": internshipStart,
      "internship.end": internshipEnd,
    };

    await Candidate.updateOne({ userId: user._id }, { $set: update });
    return redirect("/my-profile");
  } catch (error) {
    console.log(error);
    if (error instanceof mongoose.Error.ValidationError) {
      return data({ errors: error.errors }, { status: 400 });
    }
  }
}
