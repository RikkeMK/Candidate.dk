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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { format } from "date-fns";
import User, { type UserType } from "~/db/models/User";
import Candidate from "~/db/models/Candidate";
import Education, { type EducationType } from "~/db/models/Education";
import Language, { type LanguageType } from "~/db/models/Language";
import { getUserFromSession } from "~/services/auth.server";
import type { Route } from "./+types/general-info";

export async function loader({ request }: Route.LoaderArgs) {
  try {
    // Get the authenticated user from the session
    const sessionUser = await getUserFromSession(request);

    // Find the candidate associated with the authenticated user with proper population
    const candidate = await Candidate.findOne({ userId: sessionUser._id })
      .populate<{ userId: UserType }>("userId")
      .populate<{ educationId: EducationType }>("educationId")
      .populate<{ languages: LanguageType[] }>("languages")
      .lean();

    if (!candidate) {
      return { error: "Candidate profile not found" };
    }

    // Fetch all available educations for selection
    const educations = await Education.find().lean();

    // Fetch all available languages for selection
    const languages = await Language.find().lean();

    // Format and normalize the candidate data
    const formattedCandidate = {
      ...candidate,
      _id: candidate._id.toString(),
      userId: {
        ...candidate.userId,
        _id: (candidate.userId as any)._id.toString(),
      },
      educationId: candidate.educationId
        ? (candidate.educationId as any)._id.toString()
        : "",
      age: candidate.age ?? null,
      city: candidate.city || "",
      postalCode: candidate.postalCode || "",
      description: candidate.description || "",
      seeking: candidate.seeking || "",
      portfolioLink: candidate.portfolioLink || "",
      externalLinks: candidate.externalLinks || [],
      languages:
        candidate.languages?.map((lang) => ({
          ...lang,
          _id: lang._id.toString(),
        })) || [],
      fullTime: {
        searching: candidate.fullTime?.searching || false,
      },
      partTime: {
        searching: candidate.partTime?.searching || false,
      },
      internship: {
        searching: candidate.internship?.searching || false,
        start: candidate.internship?.start
          ? format(new Date(candidate.internship.start), "yyyy-MM-dd")
          : "",
        end: candidate.internship?.end
          ? format(new Date(candidate.internship.end), "yyyy-MM-dd")
          : "",
      },
      theme: candidate.theme || "",
    };

    // Format educations and languages to have string IDs
    const formattedEducations = educations.map((edu) => ({
      ...edu,
      _id: edu._id.toString(),
    }));

    const formattedLanguages = languages.map((lang) => ({
      ...lang,
      _id: lang._id.toString(),
    }));

    return {
      candidateData: formattedCandidate,
      educations: formattedEducations,
      languages: formattedLanguages,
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

export default function GeneralInfoModal({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();

  // If there's an error, just display it
  if (loaderData.error) {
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

  const { candidateData, educations, languages } = loaderData;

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
                  defaultValue={candidateData?.userId?.firstName}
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
                  defaultValue={candidateData?.userId?.lastName}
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
              defaultValue={(candidateData as any)?.age}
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

export async function action({ request }: Route.ActionArgs) {
  // try {
  //   const sessionUser = await getUserFromSession(request);
  //   if (!sessionUser || !sessionUser._id) {
  //     throw redirect("/signin");
  //   }
  //   const formData = await request.formData();
  //   // Process form data
  //   const firstName = formData.get("firstName") as string;
  //   const lastName = formData.get("lastName") as string;
  //   const age = formData.get("age") ? Number(formData.get("age")) : undefined;
  //   const city = formData.get("city") as string;
  //   const postalCode = formData.get("postalCode") as string;
  //   const educationId = formData.get("educationId") as string;
  //   const portfolioLink = formData.get("portfolioLink") as string;
  //   const externalLinksText = formData.get("externalLinks") as string;
  //   const externalLinks = externalLinksText
  //     ? externalLinksText.split("\n").filter((link) => link.trim() !== "")
  //     : [];
  //   // Handle language selection
  //   const languageIds = formData.getAll("languages") as string[];
  //   // Handle job preferences
  //   const internshipChecked = formData.get("internship") === "on";
  //   const partTimeChecked = formData.get("partTime") === "on";
  //   const fullTimeChecked = formData.get("fullTime") === "on";
  //   // Get internship dates if applicable
  //   const internshipStart = internshipChecked
  //     ? (formData.get("start") as string)
  //     : undefined;
  //   const internshipEnd = internshipChecked
  //     ? (formData.get("end") as string)
  //     : undefined;
  //   // Update user information
  //   await User.findByIdAndUpdate(sessionUser._id, {
  //     firstName,
  //     lastName,
  //   });
  //   // Update candidate information
  //   await Candidate.findOneAndUpdate(
  //     { userId: sessionUser._id },
  //     {
  //       age,
  //       city,
  //       postalCode,
  //       educationId,
  //       portfolioLink,
  //       externalLinks,
  //       languages: languageIds,
  //       "fullTime.searching": fullTimeChecked,
  //       "partTime.searching": partTimeChecked,
  //       "internship.searching": internshipChecked,
  //       "internship.start": internshipStart,
  //       "internship.end": internshipEnd,
  //     },
  //   );
  //   return redirect("/my-profile");
  // } catch (error: any) {
  //   console.error("Error in action:", error);
  //   // If the error is a redirect, throw it
  //   if (error instanceof Response && error.status === 302) {
  //     throw error;
  //   }
  //   return { error: error.message || "Error updating candidate data" };
  // }
}
