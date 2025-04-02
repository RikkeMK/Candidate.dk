import mongoose from "mongoose";
import { redirect } from "react-router";
import { useLoaderData, useNavigate, Form } from "react-router";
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
import { Checkbox } from "~/components/ui/checkbox";
import { Textarea } from "~/components/ui/textarea";
import { Label } from "~/components/ui/label";
import { useState, useEffect } from "react";
import { RadioGroup, RadioGroupItem } from "~/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { format } from "date-fns";
import User from "~/db/models/User";
import Candidate from "~/db/models/Candidate";
import Education from "~/db/models/Education";
import Language from "~/db/models/Language";
import { getUserFromSession } from "~/services/auth.server";
import type { LoaderFunctionArgs } from "react-router";

// Define interface for the loader data
interface LoaderData {
  candidateData?: {
    _id: string;
    userId: string;
    firstName: string;
    lastName: string;
    age?: number;
    city?: string;
    postalCode?: string;
    educationId?: string;
    education?: {
      _id: string;
      title: string;
    };
    description?: string;
    seeking?: string;
    portfolioLink?: string;
    externalLinks?: string[];
    theme?: string;
    fullTime?: {
      searching: boolean;
    };
    partTime?: {
      searching: boolean;
    };
    internship?: {
      start?: string;
      end?: string;
      searching: boolean;
    };
    languages?: Array<{
      _id: string;
      title: string;
    }>;
  };
  educations?: Array<{
    _id: string;
    title: string;
  }>;
  languages?: Array<{
    _id: string;
    title: string;
  }>;
  error?: string;
}

export async function loader({
  request,
}: LoaderFunctionArgs): Promise<LoaderData> {
  try {
    // Get the authenticated user from the session
    const sessionUser = await getUserFromSession(request);

    if (!sessionUser || !sessionUser._id) {
      // If no authenticated user, redirect to login
      throw redirect("/signin");
    }

    console.log("Authenticated user ID:", sessionUser._id);

    // Find the candidate associated with the authenticated user
    const candidate = await Candidate.findOne({ userId: sessionUser._id })
      .select(
        "userId fullTime partTime internship languages age city postalCode description seeking externalLinks portfolioLink educationId theme",
      )
      .populate("languages")
      .lean();

    console.log("Raw candidate data:", JSON.stringify(candidate, null, 2));

    if (!candidate) {
      console.log("No candidate found for user:", sessionUser._id);
      return { error: "Candidate profile not found" };
    }

    // Get user details (first and last name)
    const userData = await User.findById(sessionUser._id)
      .select("firstName lastName")
      .lean();

    console.log("User data:", JSON.stringify(userData, null, 2));

    // Get education details if educationId exists
    let education = null;
    if (candidate.educationId) {
      console.log("Fetching education with ID:", candidate.educationId);
      education = await Education.findById(candidate.educationId).lean();
      console.log("Education data:", JSON.stringify(education, null, 2));
    }

    // Fetch all available educations for selection
    const educations = await Education.find().lean();
    console.log("Available educations:", educations.length);

    // Fetch all available languages for selection
    const languages = await Language.find().lean();
    console.log("Available languages:", languages.length);

    // Format dates properly if they exist
    const formattedCandidate = {
      ...candidate,
      firstName: userData?.firstName || "",
      lastName: userData?.lastName || "",
      education: education,
      internship: {
        ...candidate.internship,
        start: candidate.internship?.start
          ? format(new Date(candidate.internship.start), "yyyy-MM-dd")
          : "",
        end: candidate.internship?.end
          ? format(new Date(candidate.internship.end), "yyyy-MM-dd")
          : "",
      },
    };

    console.log("Data fetched successfully");

    return {
      candidateData: formattedCandidate,
      educations,
      languages,
    };
  } catch (error: any) {
    console.error("Error in loader:", error);

    // If the error is a redirect (from getUserFromSession), throw it
    if (error instanceof Response && error.status === 302) {
      throw error;
    }

    return {
      error: error.message || "Error loading candidate data",
    };
  }
}

export default function GeneralInfoModal() {
  const data = useLoaderData<typeof loader>();
  const navigate = useNavigate();

  // If there's an error, just display it
  if (data.error) {
    return (
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) navigate(-1);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-red-600">
              Error Loading Data
            </DialogTitle>
          </DialogHeader>

          <div className="p-4 text-red-600">{data.error}</div>

          <DialogFooter>
            <Button onClick={() => navigate(-1)}>Go Back</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  const { candidateData, educations, languages } = data;

  const [internshipChecked, setInternshipChecked] = useState(
    candidateData?.internship?.searching || false,
  );

  const [dateStart, setDateStart] = useState(
    candidateData?.internship?.start || "",
  );

  // Handle date change
  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDateStart(e.target.value);
  };

  // Initialize with data from the database
  useEffect(() => {
    if (candidateData) {
      setInternshipChecked(candidateData.internship?.searching || false);
      setDateStart(candidateData.internship?.start || "");
    }
  }, [candidateData]);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate(-1);
      }}
    >
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Edit general details
          </DialogTitle>
        </DialogHeader>

        <Form method="post" className="space-y-6">
          {/* Personal details */}
          <fieldset className="space-y-3">
            <legend className="mb-2 text-lg font-bold">Personal details</legend>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="firstName" className="mb-1 block">
                  First name
                </Label>
                <Input
                  id="firstName"
                  name="firstName"
                  placeholder="First name"
                  defaultValue={candidateData?.firstName}
                />
              </div>
              <div>
                <Label htmlFor="lastName" className="mb-1 block">
                  Last name
                </Label>
                <Input
                  id="lastName"
                  name="lastName"
                  placeholder="Last name"
                  defaultValue={candidateData?.lastName}
                />
              </div>
            </div>
          </fieldset>

          {/* Age */}
          <fieldset className="space-y-3">
            <legend className="mb-2 text-lg font-bold">Age</legend>
            <Input
              id="age"
              name="age"
              type="number"
              placeholder="Age"
              defaultValue={candidateData?.age}
            />
          </fieldset>

          {/* Location */}
          <fieldset className="space-y-3">
            <legend className="mb-2 text-lg font-bold">Location</legend>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="city" className="mb-1 block">
                  City
                </Label>
                <Input
                  id="city"
                  name="city"
                  placeholder="City"
                  defaultValue={candidateData?.city}
                />
              </div>
              <div>
                <Label htmlFor="postalCode" className="mb-1 block">
                  Postal code
                </Label>
                <Input
                  id="postalCode"
                  name="postalCode"
                  placeholder="Postal code"
                  defaultValue={candidateData?.postalCode}
                />
              </div>
            </div>
          </fieldset>

          {/* Languages */}
          <fieldset className="space-y-3">
            <legend className="mb-2 text-lg font-bold">Language</legend>
            <div className="flex flex-col gap-2">
              <Select name="languages">
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select languages" />
                </SelectTrigger>
                <SelectContent>
                  {languages?.map((language) => (
                    <SelectItem key={language._id} value={language._id}>
                      {language.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="mt-2 flex flex-wrap gap-2">
                {candidateData?.languages?.map((language) => (
                  <div
                    key={language._id}
                    className="flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1"
                  >
                    <span>{language.title}</span>
                    <input
                      type="hidden"
                      name="languages"
                      value={language._id}
                    />
                  </div>
                ))}
              </div>
            </div>
          </fieldset>

          {/* Education */}
          <fieldset className="space-y-3">
            <legend className="mb-2 text-lg font-bold">
              Current education
            </legend>
            <div className="space-y-2">
              {educations?.map((education) => (
                <div
                  key={education._id}
                  className="flex items-center space-x-2"
                >
                  <input
                    type="radio"
                    id={`education-${education._id}`}
                    name="educationId"
                    value={education._id}
                    className="mr-1 accent-black"
                    defaultChecked={
                      candidateData?.educationId === education._id
                    }
                  />
                  <label htmlFor={`education-${education._id}`}>
                    {education.title}
                  </label>
                </div>
              ))}
            </div>
          </fieldset>

          {/* Currently looking for */}
          <fieldset className="space-y-3">
            <legend className="mb-2 text-lg font-bold">
              Currently looking for
            </legend>

            <div className="my-1 flex items-center space-x-2">
              <Checkbox
                id="internship"
                name="internship"
                checked={internshipChecked}
                onCheckedChange={() => setInternshipChecked(!internshipChecked)}
                className="mr-1"
                defaultChecked={candidateData?.internship?.searching}
              />
              <Label htmlFor="internship" className="cursor-pointer">
                Internship
              </Label>
            </div>

            {internshipChecked && (
              <div className="space-y-3 pl-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="start" className="mb-1 block">
                      From:
                    </Label>
                    <Input
                      id="start"
                      name="start"
                      type="date"
                      defaultValue={candidateData?.internship?.start}
                      onChange={handleStartDateChange}
                    />
                  </div>
                  <div>
                    <Label htmlFor="end" className="mb-1 block">
                      To:
                    </Label>
                    <Input
                      id="end"
                      name="end"
                      type="date"
                      min={dateStart}
                      defaultValue={candidateData?.internship?.end}
                      max={
                        dateStart
                          ? new Date(
                              new Date(dateStart).setDate(
                                new Date(dateStart).getDate() + 20 * 7,
                              ),
                            )
                              .toISOString()
                              .split("T")[0]
                          : undefined
                      }
                    />
                  </div>
                </div>
                <p className="text-xs text-gray-500">Maximum 20 weeks</p>
              </div>
            )}

            <div className="my-1 flex items-center space-x-2">
              <Checkbox
                id="partTime"
                name="partTime"
                className="mr-1"
                defaultChecked={candidateData?.partTime?.searching}
              />
              <Label htmlFor="partTime" className="cursor-pointer">
                Part time job
              </Label>
            </div>

            <div className="my-1 flex items-center space-x-2">
              <Checkbox
                id="fullTime"
                name="fullTime"
                className="mr-1"
                defaultChecked={candidateData?.fullTime?.searching}
              />
              <Label htmlFor="fullTime" className="cursor-pointer">
                Full time job
              </Label>
            </div>
          </fieldset>

          {/* Links */}
          <fieldset className="space-y-3">
            <legend className="mb-2 text-lg font-bold">Links</legend>
            <div>
              <Label htmlFor="portfolioLink" className="mb-1 block">
                Portfolio
              </Label>
              <Input
                id="portfolioLink"
                name="portfolioLink"
                placeholder="Portfolio URL"
                defaultValue={candidateData?.portfolioLink}
              />
            </div>

            <div className="mt-4">
              <Label htmlFor="externalLinks" className="mb-1 block">
                Additional Links
              </Label>
              <p className="mb-1 text-xs text-gray-500">One link per line</p>
              <Textarea
                id="externalLinks"
                name="externalLinks"
                placeholder="Example: https://www.linkedin.com/in/username/"
                rows={4}
                className="min-h-[100px]"
                defaultValue={candidateData?.externalLinks?.join("\n")}
              />
            </div>
          </fieldset>

          <DialogFooter className="flex justify-start space-x-4 pt-4">
            <Button type="submit">Save</Button>
            <DialogClose asChild>
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </DialogClose>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
