import { redirect } from "react-router";
import { useNavigate, Form } from "react-router";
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
import User, { type UserType } from "~/db/models/User";
import Candidate, { type CandidateType } from "~/db/models/Candidate";
import Education, { type EducationType } from "~/db/models/Education";
import Language, { type LanguageType } from "~/db/models/Language";
import { getUserFromSession } from "~/services/auth.server";
import { objectIdToString } from "~/lib/objectId";
import type { Route } from "./+types/general-info";
import SelectComboBox from "~/components/SelectComboBox";

export async function loader({ request }: Route.LoaderArgs) {
  try {
    // Get the authenticated user from the session
    const sessionUser = await getUserFromSession(request);
    if (!sessionUser) {
      return redirect("/signin");
    }

    // Find the candidate with all necessary populated fields
    const candidate = await Candidate.findOne({ userId: sessionUser._id })
      .populate<{ userId: UserType }>("userId")
      .populate<{ educationId: EducationType }>("educationId")
      .populate<{ languages: LanguageType[] }>("languages")
      .lean();

    if (!candidate) {
      return { error: "Candidate profile not found" };
    }

    // Fetch all available options for selection fields
    const allEducations = await Education.find().lean();
    const allLanguages = await Language.find().lean();

    // Format dates for form inputs
    const internshipStart = candidate.internship?.start
      ? new Date(candidate.internship.start).toISOString().split("T")[0]
      : "";
    const internshipEnd = candidate.internship?.end
      ? new Date(candidate.internship.end).toISOString().split("T")[0]
      : "";

    // Instead of returning nested objects, flatten the structure
    return {
      // Basic candidate info
      id: objectIdToString(candidate._id),
      firstName: candidate.userId?.firstName || "",
      lastName: candidate.userId?.lastName || "",
      age: candidate.age,
      city: candidate.city || "",
      postalCode: candidate.postalCode || "",
      portfolioLink: candidate.portfolioLink || "",

      // Education
      educationId: candidate.educationId
        ? objectIdToString(candidate.educationId._id)
        : "",
      educationTitle: candidate.educationId?.title || "",

      // Jobs
      fullTimeSearching: candidate.fullTime?.searching || false,
      partTimeSearching: candidate.partTime?.searching || false,
      internshipSearching: candidate.internship?.searching || false,
      internshipStart,
      internshipEnd,

      // Links
      externalLinks: candidate.externalLinks || [],

      // Languages as string IDs
      selectedLanguages: candidate.languages
        ? candidate.languages.map((lang) => objectIdToString(lang._id))
        : [],

      // Options for dropdowns/selects
      educations: allEducations.map((edu) => ({
        id: objectIdToString(edu._id),
        title: edu.title,
      })),

      languages: allLanguages.map((lang) => ({
        id: objectIdToString(lang._id),
        title: lang.title,
      })),
    };
  } catch (error: unknown) {
    console.error("Error in loader:", error);

    // If the error is a redirect (from getUserFromSession), throw it
    if (error instanceof Response && error.status === 302) {
      throw error;
    }

    const errorMessage =
      error instanceof Error ? error.message : "Error loading candidate data";
    return { error: errorMessage };
  }
}

export default function GeneralInfoModal({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();

  // If there's an error, just display it
  if ("error" in loaderData) {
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

          <div className="p-4 text-red-600">{loaderData.error}</div>

          <DialogFooter>
            <Button onClick={() => navigate(-1)}>Go Back</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  // With flat data structure, we can directly destructure without TypeScript issues
  const {
    id,
    firstName,
    lastName,
    age,
    city,
    postalCode,
    portfolioLink,
    educationId,
    fullTimeSearching,
    partTimeSearching,
    internshipSearching,
    internshipStart,
    internshipEnd,
    externalLinks,
    selectedLanguages,
    educations,
    languages,
  } = loaderData;

  // State for internship checkbox and date
  const [internshipChecked, setInternshipChecked] =
    useState(internshipSearching);
  const [dateStart, setDateStart] = useState(internshipStart || "");

  // Handle date change
  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDateStart(e.target.value);
  };

  // Initialize with data from the database
  useEffect(() => {
    setInternshipChecked(internshipSearching);
    setDateStart(internshipStart || "");
  }, [internshipSearching, internshipStart]);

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
                  defaultValue={firstName}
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
                  defaultValue={lastName}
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
              min="0"
              max="120"
              placeholder="Age"
              className="w-24" // Limit width to be appropriate for age values
              defaultValue={age}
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
                  defaultValue={city}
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
                  defaultValue={postalCode}
                />
              </div>
            </div>
          </fieldset>

          {/* Languages */}
          <fieldset className="space-y-3">
            <legend className="mb-2 text-lg font-bold">Language</legend>
            <div className="flex flex-col gap-2">
              <SelectComboBox
                items={languages}
                placeholder="Select languages..."
                name="languages"
                label="Languages"
                emptyText="No languages found"
                defaultSelected={selectedLanguages}
                badgeVariant="secondary"
                maxItems={5}
              />
            </div>
          </fieldset>

          {/* Education */}
          <fieldset className="space-y-3">
            <legend className="mb-2 text-lg font-bold">
              Current education
            </legend>
            <div className="space-y-2">
              {educations.map((education) => (
                <div key={education.id} className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id={`education-${education.id}`}
                    name="educationId"
                    value={education.id}
                    className="mr-1 accent-black"
                    defaultChecked={educationId === education.id}
                  />
                  <label htmlFor={`education-${education.id}`}>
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
                defaultChecked={internshipSearching}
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
                      defaultValue={internshipStart}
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
                      defaultValue={internshipEnd}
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
                defaultChecked={partTimeSearching}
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
                defaultChecked={fullTimeSearching}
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
                defaultValue={portfolioLink}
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
                defaultValue={externalLinks.join("\n")}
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

export async function action({ request }: Route.ActionArgs) {
  try {
    // Get the authenticated user from the session
    const sessionUser = await getUserFromSession(request);
    if (!sessionUser) {
      return redirect("/signin");
    }

    // Parse the form data
    const formData = await request.formData();

    // Process form data - Personal Information
    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;
    const age = formData.get("age") ? Number(formData.get("age")) : undefined;
    const city = formData.get("city") as string;
    const postalCode = formData.get("postalCode") as string;

    // Process form data - Education
    const educationId = formData.get("educationId") as string;

    // Process form data - Links
    const portfolioLink = formData.get("portfolioLink") as string;
    const externalLinksText = formData.get("externalLinks") as string;
    const externalLinks = externalLinksText
      ? externalLinksText.split("\n").filter((link) => link.trim() !== "")
      : [];

    // Handle language selection - SelectComboBox returns multiple values with the same name
    const languageIds = formData.getAll("languages") as string[];

    // Handle job preferences
    const internshipChecked = formData.has("internship");
    const partTimeChecked = formData.has("partTime");
    const fullTimeChecked = formData.has("fullTime");

    // Get internship dates if applicable
    const internshipStart = internshipChecked
      ? (formData.get("start") as string)
      : undefined;
    const internshipEnd = internshipChecked
      ? (formData.get("end") as string)
      : undefined;

    // Update user information (first name and last name)
    await User.findByIdAndUpdate(sessionUser._id, {
      firstName,
      lastName,
    });

    // Update candidate information
    await Candidate.findOneAndUpdate(
      { userId: sessionUser._id },
      {
        age,
        city,
        postalCode,
        educationId: educationId || null,
        portfolioLink,
        externalLinks,
        languages: languageIds,
        "fullTime.searching": fullTimeChecked,
        "partTime.searching": partTimeChecked,
        "internship.searching": internshipChecked,
        "internship.start": internshipStart || null,
        "internship.end": internshipEnd || null,
      },
      { new: true }, // Return the updated document
    );

    // Redirect back to the profile page
    return redirect("/my-profile");
  } catch (error: unknown) {
    console.error("Error in action:", error);

    // If the error is a redirect (from getUserFromSession), throw it
    if (error instanceof Response && error.status === 302) {
      throw error;
    }

    // Otherwise return the error message
    const errorMessage =
      error instanceof Error ? error.message : "Error updating candidate data";
    return {
      ok: false,
      error: errorMessage,
    };
  }
}
