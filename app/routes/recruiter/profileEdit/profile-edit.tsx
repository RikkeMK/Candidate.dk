import { useState, useEffect } from "react";
import { Form, useLoaderData, useNavigate } from "react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "~/components/recruiter/Dialog";
import { Textarea } from "~/components/recruiter/TextArea";

export default function ProfileEdit() {
  const { profile } = useLoaderData();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  // This function will handle all modal closing actions
  const closeModal = () => {
    setOpen(false);
    navigate("/recruiter"); // Redirects to /recruiter instead of /recruiter-profile
  };

  // Listen for dialog close events, which may come from the X button
  useEffect(() => {
    const handleDialogClose = () => {
      navigate("/recruiter");
    };

    // Add event listener for a custom close event that might be fired by the X button
    document.addEventListener("dialog-close", handleDialogClose);

    // Clean up the event listener on unmount
    return () => {
      document.removeEventListener("dialog-close", handleDialogClose);
    };
  }, [navigate]);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Edit</Button>

      <Dialog
        open={open}
        onOpenChange={(isOpen) => {
          setOpen(isOpen);
          if (!isOpen) {
            navigate("/recruiter");
          }
        }}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
          </DialogHeader>

          <Form
            method="post"
            action="/recruiter-profile/edit"
            className="space-y-6"
          >
            {/* Company Details */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Company Details</h2>

              <div>
                <label htmlFor="companyName" className="block mb-1">
                  Company Name
                </label>
                <Input
                  id="companyName"
                  name="companyName"
                  defaultValue={profile.companyName}
                />
              </div>

              <div>
                <label htmlFor="street" className="block mb-1">
                  Street
                </label>
                <Input
                  id="street"
                  name="street"
                  defaultValue={profile.address?.street}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="city" className="block mb-1">
                    City
                  </label>
                  <Input
                    id="city"
                    name="city"
                    defaultValue={profile.address?.city}
                  />
                </div>
                <div>
                  <label htmlFor="postalCode" className="block mb-1">
                    Postal Code
                  </label>
                  <Input
                    id="postalCode"
                    name="postalCode"
                    defaultValue={profile.address?.postalCode}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="description" className="block mb-1">
                  Company Description
                </label>
                <Textarea
                  name="description"
                  id="description"
                  defaultValue={profile.description}
                />
              </div>

              <div>
                <label htmlFor="internDescription" className="block mb-1">
                  Ideal Candidate Description
                </label>
                <Textarea
                  name="internDescription"
                  id="internDescription"
                  defaultValue={profile.internDescription}
                />
              </div>
            </div>

            {/* Contact Person */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Contact Person</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block mb-1">
                    First Name
                  </label>
                  <Input
                    id="firstName"
                    name="firstName"
                    defaultValue={profile.firstName}
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="block mb-1">
                    Last Name
                  </label>
                  <Input
                    id="lastName"
                    name="lastName"
                    defaultValue={profile.lastName}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="jobTitle" className="block mb-1">
                  Job Title
                </label>
                <Input
                  id="jobTitle"
                  name="jobTitle"
                  defaultValue={profile.jobTitle}
                />
              </div>

              <div>
                <label htmlFor="phoneNumber" className="block mb-1">
                  Phone Number
                </label>
                <Input
                  id="phoneNumber"
                  name="phoneNumber"
                  defaultValue={profile.phoneNumber}
                />
              </div>
            </div>

            {/* Links */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Links</h2>

              <div>
                <label htmlFor="companyWebsiteLink" className="block mb-1">
                  Company Website
                </label>
                <Input
                  id="companyWebsiteLink"
                  name="companyWebsiteLink"
                  defaultValue={profile.companyWebsiteLink}
                />
              </div>

              <div>
                <label htmlFor="jobPostsLink" className="block mb-1">
                  Job Posts Link
                </label>
                <Input
                  id="jobPostsLink"
                  name="jobPostsLink"
                  defaultValue={profile.jobPostsLinks?.[0]}
                />
              </div>
            </div>

            {/* Job Types */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Job Types</h2>

              <div className="space-y-2">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="internship"
                    name="internship"
                    className="mr-2"
                    defaultChecked={profile.internship?.searching}
                  />
                  <label htmlFor="internship">Internship</label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="partTime"
                    name="partTime"
                    className="mr-2"
                    defaultChecked={profile.partTime?.searching}
                  />
                  <label htmlFor="partTime">Part Time</label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="fullTime"
                    name="fullTime"
                    className="mr-2"
                    defaultChecked={profile.fullTime?.searching}
                  />
                  <label htmlFor="fullTime">Full Time</label>
                </div>
              </div>

              <div>
                <label htmlFor="workLocation" className="block mb-1">
                  Work Location
                </label>
                <select
                  id="workLocation"
                  name="workLocation"
                  className="w-full p-2 border rounded"
                  defaultValue={profile.workLocation}
                >
                  <option value="onsite">Onsite</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>
            </div>

            <DialogFooter className="flex justify-between">
              <Button type="submit">Save Changes</Button>
              <Button type="button" variant="outline" onClick={closeModal}>
                Cancel
              </Button>
            </DialogFooter>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
