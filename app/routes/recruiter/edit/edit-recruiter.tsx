"use client";

import { Form, redirect, useNavigate } from "react-router";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle } from "~/components/ui/dialog";
import type { Route } from "./+types/edit-recruiter";
import User from "~/db/models/User";
import Recruiter from "~/db/models/Recruiter";
import { getUser } from "~/services/auth.server";
import Benefit from "~/db/models/Benefit";
import SelectComboBox from "~/components/SelectComboBox";

interface Address {
  street: string | null;
  city: string | null;
  postalCode: string | null;
}

interface ContactPerson {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  jobTitle: string | null;
  isPrimary: boolean;
}

interface RecruiterData {
  companyName: string | null;
  companyWebsiteLink: string | null;
  jobPostsLinks: string[];
  address: Address;
  benefits: string[];
  description: string | null;
  internDescription: string | null;
  visible: boolean;
  contactPersons: ContactPerson[];
}

type RecruiterFormProps = {
  defaultValues: {
    companyName: string;
    companyWebsiteLink: string;
    jobPostsLinks: string[];
    address: {
      street: string;
      city: string;
      postalCode: string;
    };
    benefits: string[];
    description: string;
    internDescription: string;
    visible: boolean;
    contactPersons: Array<{
      firstName: string;
      lastName: string;
      email: string;
      jobTitle: string;
      isPrimary: boolean;
    }>;
  };
  errors: Record<string, string>;
};

export async function loader({ params, request }: Route.LoaderArgs) {
  const { id } = params;

  const benefits = await Benefit.find({});

  const mappedBenefits = benefits.map((benefit) => ({
    id: benefit._id.toString(),
    title: benefit.title,
  }));
  console.log("Mapped benefits:", mappedBenefits);

  const userId = await getUser(request);

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }
  const recruiter = await Recruiter.findOne({ _id: id }).populate("benefits");
  if (!recruiter) {
    throw new Error("Recruiter not found");
  }

  if (user._id.toString() !== recruiter.userId.toString()) {
    throw new Error("User does not have permission to edit this recruiter");
  }

  const profile = {
    _id: recruiter._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: user.avatar || null,
    jobTitle: recruiter.jobTitle || "",
    phoneNumber: recruiter.phoneNumber || "",
    email: user.email,
    companyName: recruiter.companyName || "",
    companyWebsiteLink: recruiter.companyWebsiteLink || "",
    jobPostsLinks: recruiter.jobPostsLinks || [],
    companyImage: null,
    address: recruiter.address || {
      street: "",
      city: "",
      postalCode: "",
    },
    benefits: recruiter.benefits || [],
    description: recruiter.description || "",
    internDescription: recruiter.internDescription || "",
    matchAgent: recruiter.matchAgent || [],
    contactPersons:
      recruiter.contactPersons?.map((person: any) => ({
        id: person._id.toString(),
        firstName: person.firstName || "",
        lastName: person.lastName || "",
        jobTitle: person.jobTitle || "",
        email: person.email || "",
        avatar: person.avatar || null,
        isPrimary: person.isPrimary || false,
      })) || [],
    cover: null,
    visible: recruiter.visible || false,
  };

  // Extract benefit IDs for the SelectComboBox
  const benefitIds =
    recruiter.benefits?.map((benefit: any) =>
      benefit._id ? benefit._id.toString() : benefit.toString(),
    ) || [];

  console.log("Benefit IDs for SelectComboBox:", benefitIds);
  console.log("Recruiter benefits:", recruiter.benefits);

  // If no contact persons are defined, create a default one based on the user
  if (!profile.contactPersons || profile.contactPersons.length === 0) {
    profile.contactPersons = [
      {
        id: "default",
        firstName: user.firstName,
        lastName: user.lastName,
        jobTitle: "",
        email: user.email,
        avatar: null,
        isPrimary: true,
      },
    ];
  }

  return { profile, mappedBenefits, benefitIds, id };
}

export default function RecruiterForm({ loaderData }: Route.ComponentProps) {
  const { id } = loaderData;
  const navigate = useNavigate();
  const benefits = loaderData.mappedBenefits;
  const benefitIds = loaderData.benefitIds || [];

  const defaultValues = loaderData.profile; // ✅ use loader data directly
  const errors: Record<string, string> = {};

  const primaryContact = defaultValues.contactPersons?.find(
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
        <DialogTitle>Company Details</DialogTitle>
        <Form method="post" className="space-y-6">
          <Card className="p-6">
            <div className="space-y-4">
              <Label
                htmlFor="companyName"
                className={errors.companyName ? "text-red-500" : ""}
              >
                Company Name
              </Label>
              <Input
                id="companyName"
                name="companyName"
                defaultValue={defaultValues.companyName}
                className={errors.companyName ? "border-red-500" : ""}
              />
              {errors.companyName && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.companyName}
                </p>
              )}

              <Label htmlFor="street">Street</Label>
              <Input
                id="street"
                name="street"
                defaultValue={defaultValues.address?.street || ""}
              />

              <div className="flex gap-4">
                <div className="space-y-4">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    name="city"
                    defaultValue={defaultValues.address?.city || ""}
                  />
                </div>
                <div className="space-y-4">
                  <Label htmlFor="postalCode">Postal Code</Label>
                  <Input
                    id="postalCode"
                    name="postalCode"
                    defaultValue={defaultValues.address?.postalCode || ""}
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

              <Label htmlFor="description">Company Description</Label>
              <Textarea
                id="description"
                name="description"
                defaultValue={defaultValues.description}
                rows={5}
                className="bg-white"
              />

              <Label htmlFor="internDescription">Internship Description</Label>
              <Textarea
                id="internDescription"
                name="internDescription"
                defaultValue={defaultValues.internDescription}
                rows={5}
                className="bg-white"
              />
            </div>
          </Card>

          <h2 className="mb-4 text-xl font-semibold">Job Posts</h2>
          <Card className="p-6">
            <div className="space-y-4">
              <Label htmlFor="jobPostsLinks">Company Job Posts</Label>
              <p className="mt-1 text-xs text-gray-500">
                Provide a link to your company's webpage where you host job
                postings
              </p>
              <Input
                id="jobPostsLinks"
                name="jobPostsLinks"
                defaultValue={defaultValues.jobPostsLinks.join("\n")}
                placeholder="Job Posts URL"
              />
            </div>
          </Card>

          <h2 className="mb-4 text-xl font-semibold">Primary Contact Person</h2>

          <Card className="p-6">
            <div className="space-y-4">
              <Label htmlFor="contactPersonFirstName">First Name</Label>
              <Input
                id="contactPersonFirstName"
                name="contactPersonFirstName"
                defaultValue={primaryContact.firstName}
              />

              <Label htmlFor="contactPersonLastName">Last Name</Label>
              <Input
                id="contactPersonLastName"
                name="contactPersonLastName"
                defaultValue={primaryContact.lastName}
              />

              <Label htmlFor="contactPersonEmail">Email</Label>
              <Input
                id="contactPersonEmail"
                name="contactPersonEmail"
                type="email"
                defaultValue={primaryContact.email}
              />

              <Label htmlFor="contactPersonJobTitle">Job Title</Label>
              <Input
                id="contactPersonJobTitle"
                name="contactPersonJobTitle"
                defaultValue={primaryContact.jobTitle}
              />
            </div>
          </Card>

          <h2 className="mb-4 text-xl font-semibold">Benefits</h2>
          <Card className="p-6">
            <SelectComboBox
              items={benefits}
              maxItems={20}
              placeholder="Select benefits..."
              name="benefits"
              label="Benefits"
              emptyText="No benefits found"
              defaultSelected={benefitIds}
            />
          </Card>

          <h2 className="mb-4 text-xl font-semibold">Links</h2>
          <Card className="p-6">
            <div className="space-y-4">
              <Label htmlFor="companyWebsiteLink">Company Website</Label>
              <Input
                id="companyWebsiteLink"
                name="companyWebsiteLink"
                defaultValue={defaultValues.companyWebsiteLink}
                placeholder="https://example.com"
                type="url"
              />
            </div>
          </Card>

          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => window.history.back()}
            >
              Cancel
            </Button>
            <Button type="submit">Save Profile</Button>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  console.log("ACTION HIT");

  const { id } = params;

  try {
    const currentUser = await getUser(request);
    if (!currentUser) return redirect("/signin");
    if (!id) throw new Error("Recruiter ID is missing");

    const formData = await request.formData();
    const selectedBenefits = formData
      .getAll("benefits")
      .map((b) => b.toString())
      .filter((id) => id.trim() !== ""); // Filter out empty strings

    console.log("Selected benefits:", selectedBenefits);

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
