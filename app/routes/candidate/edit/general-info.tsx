import { redirect } from "react-router";
import { useNavigate, Form } from "react-router";
// Remove Radix Dialog imports since we're using custom dialog
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Label } from "~/components/ui/label";
import User, { type UserType } from "~/db/models/User";
import Candidate, { type CandidateType } from "~/db/models/Candidate";
import Education, { type EducationType } from "~/db/models/Education";
import Language, { type LanguageType } from "~/db/models/Language";
import { requireCandidate } from "~/services/auth.server";
import { objectIdToString } from "~/lib/objectId";
import type { Route } from "./+types/general-info";
import SelectComboBox from "~/components/SelectComboBox";
import { ChatBoxCompatibleDialogContent } from "~/components/ui/chatbox-compatible-dialog";

export async function loader({ request }: Route.LoaderArgs) {
  try {
    // Get the authenticated user from the session
    const sessionUser = await requireCandidate(request);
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
      contactEmail: candidate.contactEmail || "",

      // Education
      educationId: candidate.educationId
        ? objectIdToString(candidate.educationId._id)
        : "",
      educationTitle: candidate.educationId?.title || "",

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
      <ChatBoxCompatibleDialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <div className="flex flex-col gap-2 text-center sm:text-left">
          <h2 className="text-xl font-bold text-red-600">Error loading data</h2>
        </div>

        <div className="p-4 text-red-600">{loaderData.error}</div>

        <div className="flex justify-start space-x-4 pt-4">
          <Button onClick={() => navigate(-1)}>Go back</Button>
        </div>
      </ChatBoxCompatibleDialogContent>
    );
  }

  // With flat data structure, we can directly destructure without TypeScript issues
  const {
    firstName,
    lastName,
    age,
    city,
    postalCode,
    portfolioLink,
    educationId,
    externalLinks,
    selectedLanguages,
    educations,
    languages,
    contactEmail,
  } = loaderData;

  return (
    <ChatBoxCompatibleDialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
      <div className="flex flex-col gap-2 text-center sm:text-left">
        <h2 className="text-xl font-bold">Edit general details</h2>
      </div>

      <Form method="post" className="space-y-6">
        {/* All your existing form content stays exactly the same */}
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

        <fieldset className="space-y-3">
          <legend className="mb-2 text-lg font-bold">Age</legend>
          <Input
            id="age"
            name="age"
            type="number"
            min="0"
            max="120"
            placeholder="Age"
            className="w-24"
            defaultValue={age ?? undefined}
          />
        </fieldset>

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

        <fieldset className="space-y-3">
          <legend className="mb-2 text-lg font-bold">Current education</legend>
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
          <div>
            <Label htmlFor="contactEmail" className="mb-1 block">
              Contact Email
            </Label>
            <Input
              id="contactEmail"
              name="contactEmail"
              placeholder="Contact Email"
              defaultValue={contactEmail}
            />
          </div>

          <div className="mt-4">
            <Label htmlFor="externalLinks" className="mb-1 block">
              Additional links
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

        <div className="flex justify-start space-x-4 pt-4">
          <Button type="submit">Save</Button>
          <Button variant="outline" type="button" onClick={() => navigate(-1)}>
            Cancel
          </Button>
        </div>
      </Form>
    </ChatBoxCompatibleDialogContent>
  );
}

export async function action({ request }: Route.ActionArgs) {
  try {
    // Get the authenticated user from the session
    const sessionUser = await requireCandidate(request);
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
    const contactEmail = formData.get("contactEmail") as string;
    const externalLinksText = formData.get("externalLinks") as string;
    const externalLinks = externalLinksText
      ? externalLinksText.split("\n").filter((link) => link.trim() !== "")
      : [];

    // Handle language selection - SelectComboBox returns multiple values with the same name
    const languageIds = formData.getAll("languages") as string[];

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
        contactEmail,
        externalLinks,
        languages: languageIds,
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
