import { useNavigate } from "react-router";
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
import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "~/components/ui/radio-group";
import { Form } from "react-router";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";

export default function GeneralInfoModal() {
  const navigate = useNavigate();
  const [internshipChecked, setInternshipChecked] = useState(false);
  const [dateStart, setDateStart] = useState("");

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
                />
              </div>
              <div>
                <Label htmlFor="lastName" className="mb-1 block">
                  Last name
                </Label>
                <Input id="lastName" name="lastName" placeholder="Last name" />
              </div>
            </div>
          </fieldset>

          {/* Age */}
          <fieldset className="space-y-3">
            <legend className="mb-2 text-lg font-bold">Age</legend>
            <Input id="age" name="age" type="number" placeholder="Age" />
          </fieldset>

          {/* Location */}
          <fieldset className="space-y-3">
            <legend className="mb-2 text-lg font-bold">Location</legend>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="city" className="mb-1 block">
                  City
                </Label>
                <Input id="city" name="city" placeholder="City" />
              </div>
              <div>
                <Label htmlFor="postalCode" className="mb-1 block">
                  Postal code
                </Label>
                <Input
                  id="postalCode"
                  name="postalCode"
                  placeholder="Postal code"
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
                  <SelectItem value="english">English</SelectItem>
                  <SelectItem value="danish">Danish</SelectItem>
                  <SelectItem value="german">German</SelectItem>
                  <SelectItem value="french">French</SelectItem>
                  <SelectItem value="spanish">Spanish</SelectItem>
                </SelectContent>
              </Select>

              <div className="mt-2 flex flex-wrap gap-2">
                <div className="flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1">
                  <span>English</span>
                  <input type="hidden" name="languages" value="english" />
                </div>
                <div className="flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1">
                  <span>Danish</span>
                  <input type="hidden" name="languages" value="danish" />
                </div>
              </div>
            </div>
          </fieldset>

          {/* Education */}
          <fieldset className="space-y-3">
            <legend className="mb-2 text-lg font-bold">
              Current education
            </legend>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="education-1"
                  name="education"
                  value="education-1"
                  className="mr-1 accent-black"
                />
                <label htmlFor="education-1">Web Development</label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="education-2"
                  name="education"
                  value="education-2"
                  className="mr-1 accent-black"
                />
                <label htmlFor="education-2">Computer Science</label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="education-3"
                  name="education"
                  value="education-3"
                  className="mr-1 accent-black"
                />
                <label htmlFor="education-3">Data Science</label>
              </div>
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
                      onChange={(e) => setDateStart(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="end" className="mb-1 block">
                      To:
                    </Label>
                    <Input id="end" name="end" type="date" min={dateStart} />
                  </div>
                </div>
                <p className="text-xs text-gray-500">Maximum 20 weeks</p>
              </div>
            )}

            <div className="my-1 flex items-center space-x-2">
              <Checkbox id="partTime" name="partTime" className="mr-1" />
              <Label htmlFor="partTime" className="cursor-pointer">
                Part time job
              </Label>
            </div>

            <div className="my-1 flex items-center space-x-2">
              <Checkbox id="fullTime" name="fullTime" className="mr-1" />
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
