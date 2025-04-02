import { Form } from "react-router";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Switch } from "~/components/ui/switch";
import { Dialog, DialogContent, DialogTitle } from "~/components/ui/dialog";
import type { Route } from "../../+types/home";
import User from "~/db/models/User";
import Recruiter from "~/db/models/Recruiter";
import { getUser } from "~/services/auth.server";
import { redirect } from "react-router";
import { sessionStorage } from "~/services/session.server";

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

export async function loader({ request }: Route.LoaderArgs) {
  const userId = await getUser(request);

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }
  const recruiter = await Recruiter.findOne({ userId: user._id });

  // Transform the real data to match the expected format in the component
  if (!recruiter) {
    throw new Error("Recruiter not found");
  }

  const profile = {
    _id: recruiter._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: null, // No avatar in the provided data
    jobTitle: "", // No job title in the provided data
    phoneNumber: "", // No phone number in the provided data
    email: user.email,
    companyName: recruiter.companyName || "",
    companyWebsiteLink: "", // No website link in the provided data
    jobPostsLinks: recruiter.jobPostsLinks || [],
    companyImage: null,
    address: recruiter.address || {
      street: "",
      city: "",
      postalCode: "",
    },
    benefits: recruiter.benefits || [],
    description: "", // No description in the provided data
    internDescription: "", // No intern description in the provided data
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

  return { profile };
}

export default function RecruiterForm({
  defaultValues = {
    companyName: "",
    companyWebsiteLink: "",
    jobPostsLinks: [],
    address: {
      street: "",
      city: "",
      postalCode: "",
    },
    benefits: [],
    description: "",
    internDescription: "",
    visible: false,
    contactPersons: [],
  }, // Provide a fallback value
  errors = {},
}: RecruiterFormProps) {
  // Find the primary contact person
  const primaryContact = defaultValues.contactPersons?.find(
    (contact) => contact.isPrimary,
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
      if (!open) navigate("/recruiter");
    }}
  >
    <Form method="post" className="space-y-6">
      <Card className="p-6">
        <h2 className="mb-4 text-xl font-semibold">Company Information</h2>

        <div className="space-y-4">
          <div>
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
              <p className="mt-1 text-sm text-red-500">{errors.companyName}</p>
            )}
          </div>

          <div>
            <Label htmlFor="companyWebsiteLink">Company Website</Label>
            <Input
              id="companyWebsiteLink"
              name="companyWebsiteLink"
              defaultValue={defaultValues.companyWebsiteLink}
              placeholder="https://example.com"
              type="url"
            />
          </div>

          <div>
            <Label htmlFor="jobPostsLinks">Job Posts Links</Label>
            <Textarea
              id="jobPostsLinks"
              name="jobPostsLinks"
              defaultValue={defaultValues.jobPostsLinks.join("\n")}
              placeholder="One link per line"
              rows={3}
            />
            <p className="mt-1 text-xs text-gray-500">
              Enter one link per line
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="mb-4 text-xl font-semibold">Address</h2>

        <div className="space-y-4">
          <div>
            <Label htmlFor="street">Street</Label>
            <Input
              id="street"
              name="street"
              defaultValue={defaultValues.address?.street || ""}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                name="city"
                defaultValue={defaultValues.address?.city || ""}
              />
            </div>

            <div>
              <Label htmlFor="postalCode">Postal Code</Label>
              <Input
                id="postalCode"
                name="postalCode"
                defaultValue={defaultValues.address?.postalCode || ""}
              />
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="mb-4 text-xl font-semibold">Primary Contact Person</h2>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="contactPersonFirstName">First Name</Label>
              <Input
                id="contactPersonFirstName"
                name="contactPersonFirstName"
                defaultValue={primaryContact.firstName}
              />
            </div>

            <div>
              <Label htmlFor="contactPersonLastName">Last Name</Label>
              <Input
                id="contactPersonLastName"
                name="contactPersonLastName"
                defaultValue={primaryContact.lastName}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="contactPersonEmail">Email</Label>
            <Input
              id="contactPersonEmail"
              name="contactPersonEmail"
              type="email"
              defaultValue={primaryContact.email}
            />
          </div>

          <div>
            <Label htmlFor="contactPersonJobTitle">Job Title</Label>
            <Input
              id="contactPersonJobTitle"
              name="contactPersonJobTitle"
              defaultValue={primaryContact.jobTitle}
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="mb-4 text-xl font-semibold">Company Details</h2>

        <div className="space-y-4">
          <div>
            <Label htmlFor="description">Company Description</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={defaultValues.description}
              rows={5}
            />
          </div>

          <div>
            <Label htmlFor="internDescription">Internship Description</Label>
            <Textarea
              id="internDescription"
              name="internDescription"
              defaultValue={defaultValues.internDescription}
              rows={5}
            />
          </div>

          <div>
            <Label htmlFor="benefits">Benefits</Label>
            <Textarea
              id="benefits"
              name="benefits"
              defaultValue={defaultValues.benefits.join("\n")}
              placeholder="One benefit per line"
              rows={4}
            />
            <p className="mt-1 text-xs text-gray-500">
              Enter one benefit per line
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="mb-4 text-xl font-semibold">Visibility Settings</h2>

        <div className="flex items-center space-x-2">
          <Switch
            id="visible"
            name="visible"
            defaultChecked={defaultValues.visible}
            value="true"
          />
          <Label htmlFor="visible">Make profile visible to candidates</Label>
        </div>
        <p className="mt-2 text-sm text-gray-500">
          When disabled, your profile will not be visible to candidates in
          search results
        </p>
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
    </Dialog>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const authUserId = session.get("authUserId");

  if (!authUserId) {
    throw redirect("/signin");
  }

  const formData = await request.formData();

  const recruiterData = {
    companyName: formData.get("companyName"),
    companyWebsiteLink: formData.get("companyWebsiteLink"),
    jobPostsLinks: formData.get("jobPostsLinks")
      ? (formData.get("jobPostsLinks") as string | null)
          ?.split("\n")
          .map((link) => link.trim()) || []
      : [],
    address: {
      street: formData.get("street"),
      city: formData.get("city"),
      postalCode: formData.get("postalCode"),
    },
    benefits: formData.get("benefits")
      ? (formData.get("benefits") as string | null)
          ?.split("\n")
          .map((benefit) => benefit.trim()) || []
      : [],
    description: formData.get("description"),
    internDescription: formData.get("internDescription"),
    visible: formData.get("visible") === "true",
    contactPersons: [
      {
        firstName: formData.get("contactPersonFirstName"),
        lastName: formData.get("contactPersonLastName"),
        email: formData.get("contactPersonEmail"),
        jobTitle: formData.get("contactPersonJobTitle"),
        isPrimary: true,
      },
    ],
  };

  const userId = await getUser(request);
  const existingRecruiter = await Recruiter.findOne({ userId });

  if (!existingRecruiter) {
    throw new Error("Recruiter profile not found");
  }

  await Recruiter.findByIdAndUpdate(existingRecruiter._id, recruiterData);

  return redirect("/recruiter/profile");
}
