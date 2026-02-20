import { Form, redirect, useNavigate, useNavigation } from "react-router";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Dialog, DialogContent, DialogTitle } from "~/components/ui/dialog";
import Recruiter from "~/db/models/Recruiter";
import { requireRecruiter } from "~/services/auth.server";
import { toast } from "sonner";
import { useEffect } from "react";
import type { Route } from "./+types/edit-contactperson";

type EditContactPersonLoaderData = {
  contactPersons: {
    id: string;
    firstName: string;
    lastName: string;
    jobTitle: string;
    email: string;
    avatar: string | null;
    isPrimary: boolean;
  }[];
  phoneNumber?: string;
  id: string;
};

type EditContactPersonActionData =
  | { success: true; message: string }
  | { success: false; message: string };

export async function loader({ params, request }: Route.LoaderArgs) {
  const user = await requireRecruiter(request);
  const { id } = params;

  const recruiter = await Recruiter.findOne({ userId: user._id });
  if (!recruiter) throw new Error("Recruiter not found");

  let contactPersons =
    recruiter.contactPersons?.map((person: any) => ({
      id: person._id.toString(),
      firstName: person.firstName || "",
      lastName: person.lastName || "",
      jobTitle: person.jobTitle || "",
      email: person.email || "",
      avatar: person.avatar || null,
      isPrimary: person.isPrimary || false,
    })) || [];

  if (contactPersons.length === 0) {
    contactPersons = [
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

  return {
    contactPersons,
    phoneNumber: recruiter.phoneNumber || "", // Add the phone number to the loader data
    id,
  };
}

export default function EditContactPerson({
  loaderData,
  actionData,
}: {
  loaderData: EditContactPersonLoaderData;
  actionData?: EditContactPersonActionData;
}) {
  const navigate = useNavigate();
  const navigation = useNavigation(); // FIX: Added to track form status

  const { id, phoneNumber } = loaderData;

  useEffect(() => {
    if (actionData?.success && navigation.state === "idle") {
      toast.success("Kontaktperson opdateret");
      navigate(`/recruiter/${id}`); // immediate redirect
    }

    if (actionData?.success === false && navigation.state === "idle") {
      toast.error(actionData.message || "Noget gik galt – prøv igen");
    }
  }, [actionData, navigation.state]);

  const contactPersons = loaderData.contactPersons;

  const primaryContact = contactPersons.find(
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
        if (!open) navigate(`/recruiter/${id}`);
      }}
    >
      <DialogContent className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-full max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg bg-white p-6 shadow-lg dark:bg-gray-900">
        <DialogTitle>Contact Information</DialogTitle>
        <Form method="post" className="space-y-6">
          <Card className="p-6">
            <div className="space-y-4">
              {/* Contact Person Information */}
              <div className="flex gap-4">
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
                  <Label htmlFor="contactPersonLastName" className="text-md">
                    Last name
                  </Label>
                  <Input
                    id="contactPersonLastName"
                    name="contactPersonLastName"
                    defaultValue={primaryContact.lastName}
                  />
                </div>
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

              {/* Phone Number Field */}
              <div className="space-y-2">
                <Label htmlFor="phoneNumber" className="text-md">
                  Phone Number
                </Label>
                <Input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  defaultValue={phoneNumber}
                  placeholder="+45 12 34 56 78"
                />
              </div>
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

export async function action({ request }: Route.ActionArgs) {
  const currentUser = await requireRecruiter(request);
  try {
    const formData = await request.formData();
    const existingRecruiter = await Recruiter.findOne({
      userId: currentUser._id,
    });
    if (!existingRecruiter) throw new Error("Recruiter profile not found");

    const updatedContactPerson = {
      firstName: formData.get("contactPersonFirstName") || "",
      lastName: formData.get("contactPersonLastName") || "",
      email: formData.get("contactPersonEmail") || "",
      jobTitle: formData.get("contactPersonJobTitle") || "",
      isPrimary: true,
    };

    // Get the phone number from the form
    const phoneNumber = formData.get("phoneNumber")?.toString() || "";

    await Recruiter.findByIdAndUpdate(
      existingRecruiter._id,
      {
        $set: {
          contactPersons: [updatedContactPerson],
          phoneNumber: phoneNumber, // Update the phone number
        },
      },
      { new: true },
    );

    return {
      success: true,
      message: "Contact information updated successfully",
    }; // Updated message
  } catch (error) {
    console.error("❌ ACTION ERROR", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return { success: false, message };
  }
}
