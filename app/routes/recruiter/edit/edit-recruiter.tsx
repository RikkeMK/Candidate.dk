"use client";

import { Form, redirect, useNavigate } from "react-router";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle } from "~/components/ui/dialog";
import type { Route } from "./+types/edit-recruiter";
import User, { type UserType } from "~/db/models/User";
import Recruiter from "~/db/models/Recruiter";
import { requireRecruiter } from "~/services/auth.server";
import Benefit, { type BenefitType } from "~/db/models/Benefit";
import Skill, { type SkillType } from "~/db/models/Skill";
import SelectComboBox from "~/components/SelectComboBox";

interface ContactPerson {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  jobTitle: string | null;
  isPrimary: boolean;
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const user = await requireRecruiter(request);
  const { id } = params;

  const benefits = await Benefit.find({});
  const skills = await Skill.find({});

  const mappedBenefits = benefits.map((benefit) => ({
    id: benefit._id.toString(),
    title: benefit.title || "", // Provide default empty string for null/undefined titles
  }));

  const mappedSkills = skills.map((skill) => ({
    id: skill._id.toString(),
    title: skill.title || "", // Provide default empty string for null/undefined titles
  }));

  const userId = await requireRecruiter(request);

  const profile = await Recruiter.findById(id)
    .populate<{ benefits: BenefitType[] }>("benefits")
    .populate<{ skills: SkillType[] }>("skills")
    .populate<{ userId: UserType }>("userId")
    .lean();

  if (!profile) {
    throw new Error("Recruiter not found");
  }

  if (userId.toString() !== profile.userId.toString()) {
    throw new Error("User does not have permission to edit this recruiter");
  }

  // Extract benefit IDs for the SelectComboBox
  const benefitIds =
    profile.benefits?.map((benefit: any) =>
      benefit._id ? benefit._id.toString() : benefit.toString(),
    ) || [];

  const skillIds =
    profile.skills?.map((skill: any) =>
      skill._id ? skill._id.toString() : skill.toString(),
    ) || [];

  return { profile, mappedBenefits, benefitIds, mappedSkills, skillIds, id };
}

export default function RecruiterForm({ loaderData }: Route.ComponentProps) {
  const { id } = loaderData;
  const navigate = useNavigate();

  const { profile, mappedBenefits, benefitIds, mappedSkills, skillIds } =
    loaderData;
  const defaultValues = profile;

  // const defaultValues = loaderData.profile; // ✅ use loader data directly
  const errors: Record<string, string> = {};

  const primaryContact = defaultValues?.contactPersons?.find(
    (contact: ContactPerson) => contact.isPrimary, // it works but Typescript doesn't know the type of contact
  ) || {
    firstName: "",
    lastName: "",
    email: "",
    jobTitle: "",
    isPrimary: true,
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) navigate(`/recruiter/${id}`); // Close the dialog and navigate back to the recruiter profile
      }}
    >
      <DialogContent className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-full max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg bg-white p-6 shadow-lg dark:bg-gray-900">
        <DialogTitle>Company details</DialogTitle>
        <Form method="post" className="space-y-6">
          <Card className="p-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="companyName"
                  className={errors.companyName ? "text-red-500" : "text-md"}
                >
                  Company name
                </Label>
                <Input
                  id="companyName"
                  name="companyName"
                  defaultValue={defaultValues?.companyName || ""}
                  className={errors.companyName ? "border-red-500" : ""}
                />
                {errors.companyName && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.companyName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="street" className="text-md">
                  Street
                </Label>
                <Input
                  id="street"
                  name="street"
                  defaultValue={defaultValues?.address?.street || ""}
                />
              </div>

              <div className="flex gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city" className="text-md">
                    City
                  </Label>
                  <Input
                    id="city"
                    name="city"
                    defaultValue={defaultValues?.address?.city || ""}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode" className="text-md">
                    Postal code
                  </Label>
                  <Input
                    id="postalCode"
                    name="postalCode"
                    defaultValue={defaultValues?.address?.postalCode || ""}
                    maxLength={4}
                    pattern="\d*"
                    inputMode="numeric"
                    onKeyPress={(e) => {
                      if (!/[0-9]/.test(e.key)) {
                        e.preventDefault();
                      }
                    }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                {" "}
                <Label htmlFor="description" className="text-md">
                  Company description
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={defaultValues?.description || ""}
                  rows={5}
                  className="bg-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="internDescription" className="text-md">
                  Internship description
                </Label>
                <Textarea
                  id="internDescription"
                  name="internDescription"
                  defaultValue={defaultValues?.internDescription || ""}
                  rows={5}
                  className="bg-white"
                />
              </div>
            </div>
          </Card>

          <h2 className="mb-4 text-xl font-semibold">Job posts</h2>
          <Card className="p-6">
            <div className="space-y-2">
              <Label htmlFor="jobPostsLinks" className="text-md">
                Company job posts
              </Label>
              <p className="mt-1 text-xs text-gray-500">
                Provide a link to your company's webpage where you host job
                postings
              </p>
              <Input
                id="jobPostsLinks"
                name="jobPostsLinks"
                defaultValue={defaultValues?.jobPostsLinks.join("\n")}
                placeholder="Job Posts URL"
              />
            </div>
          </Card>

          <h2 className="mb-4 text-xl font-semibold">Primary contact person</h2>

          <Card className="p-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="contactPersonFirstName" className="text-md">
                  First name
                </Label>
                <Input
                  id="contactPersonFirstName"
                  name="contactPersonFirstName"
                  defaultValue={primaryContact.firstName}
                />
              </div>

              <div className="space-y-2">
                {" "}
                <Label htmlFor="contactPersonLastName" className="text-md">
                  Last name
                </Label>
                <Input
                  id="contactPersonLastName"
                  name="contactPersonLastName"
                  defaultValue={primaryContact.lastName}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactPersonEmail" className="text-md">
                  Email
                </Label>
                <Input
                  id="contactPersonEmail"
                  name="contactPersonEmail"
                  type="email"
                  defaultValue={primaryContact.email}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactPersonJobTitle" className="text-md">
                  Job title
                </Label>
                <Input
                  id="contactPersonJobTitle"
                  name="contactPersonJobTitle"
                  defaultValue={primaryContact.jobTitle}
                />
              </div>
            </div>
          </Card>

          <h2 className="mb-4 text-xl font-semibold">Benefits</h2>
          <Card className="gap-2 p-6">
            <SelectComboBox
              items={mappedBenefits || []}
              maxItems={20}
              placeholder="Select benefits..."
              name="benefits"
              label="Benefits"
              emptyText="No benefits found"
              defaultSelected={benefitIds}
            />
          </Card>

          <h2 className="mb-4 text-xl font-semibold">Skills</h2>
          <Card className="gap-2 p-6">
            <SelectComboBox
              items={mappedSkills || []}
              maxItems={20}
              placeholder="Select skills..."
              name="skills"
              label="Skills"
              emptyText="No skills found"
              defaultSelected={skillIds}
            />
          </Card>

          <h2 className="mb-4 text-xl font-semibold">Links</h2>
          <Card className="p-6">
            <div className="space-y-2">
              <Label htmlFor="companyWebsiteLink" className="text-md">
                Company website
              </Label>
              <Input
                id="companyWebsiteLink"
                name="companyWebsiteLink"
                defaultValue={defaultValues?.companyWebsiteLink || ""}
                placeholder="https://example.com"
                type="url"
              />
              <p className="text-xs text-gray-500"></p>
            </div>
          </Card>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => window.history.back()}
            >
              Cancel
            </Button>
            <Button type="submit">Save profile</Button>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const currentUser = await requireRecruiter(request);
  const { id } = params;

  try {
    if (!id) throw new Error("Recruiter ID is missing");

    const formData = await request.formData();
    const selectedBenefits = formData
      .getAll("benefits")
      .map((b) => b.toString())
      .filter((id) => id.trim() !== ""); // Filter out empty strings

    const selectedSkills = formData
      .getAll("skills")
      .map((b) => b.toString())
      .filter((id) => id.trim() !== ""); // Filter out empty strings

    // Debug log removed to prevent information leakage in production.

    const existingRecruiter = await Recruiter.findById(id);
    if (!existingRecruiter) throw new Error("Recruiter profile not found");

    // Check if the logged-in user is the owner of the recruiter profile
    if (existingRecruiter.userId.toString() !== currentUser._id.toString()) {
      throw new Error(
        "You do not have permission to edit this recruiter profile",
      );
    }

    // 🔁 Only override if new value is provided
    const updatedRecruiterData = {
      companyName: formData.get("companyName") || existingRecruiter.companyName,
      companyWebsiteLink:
        formData.get("companyWebsiteLink") ||
        existingRecruiter.companyWebsiteLink,
      jobPostsLinks:
        ((formData.get("jobPostsLinks") as string) || "")
          .split("\n")
          .map((link) => link.trim())
          .filter(Boolean).length > 0
          ? ((formData.get("jobPostsLinks") as string) || "")
              .split("\n")
              .map((link) => link.trim())
              .filter(Boolean)
          : existingRecruiter.jobPostsLinks,
      address: {
        street: formData.get("street") || existingRecruiter.address?.street,
        city: formData.get("city") || existingRecruiter.address?.city,
        postalCode:
          formData.get("postalCode") || existingRecruiter.address?.postalCode,
      },
      benefits:
        selectedBenefits.length > 0
          ? selectedBenefits
          : existingRecruiter.benefits,
      skills:
        selectedSkills.length > 0 ? selectedSkills : existingRecruiter.skills,
      description: formData.get("description") || existingRecruiter.description,
      internDescription:
        formData.get("internDescription") ||
        existingRecruiter.internDescription,
      visible: formData.get("visible") === "true" || existingRecruiter.visible,
      contactPersons: [
        {
          firstName:
            formData.get("contactPersonFirstName") ||
            existingRecruiter.contactPersons?.[0]?.firstName,
          lastName:
            formData.get("contactPersonLastName") ||
            existingRecruiter.contactPersons?.[0]?.lastName,
          email:
            formData.get("contactPersonEmail") ||
            existingRecruiter.contactPersons?.[0]?.email,
          jobTitle:
            formData.get("contactPersonJobTitle") ||
            existingRecruiter.contactPersons?.[0]?.jobTitle,
          isPrimary: true,
        },
      ],
    };

    const result = await Recruiter.findByIdAndUpdate(
      existingRecruiter._id,
      updatedRecruiterData,
      { new: true }, // returns updated doc (optional)
    );

    console.log("✅ Recruiter updated:", result);
    return redirect(`/recruiter/${id}`);
  } catch (err) {
    console.error("❌ ACTION ERROR", err);
    throw err;
  }
}
