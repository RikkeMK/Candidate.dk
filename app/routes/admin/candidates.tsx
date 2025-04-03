import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Checkbox } from "~/components/ui/checkbox";
import Candidate from "~/db/models/Candidate";
import type { Route } from "./+types/candidates";
import DeleteUserForm from "~/components/DeleteUserForm";
import { objectIdToString } from "~/lib/objectId";
import { useState } from "react";
import type { MetaArgs } from "react-router";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Candidates" },
    { name: "description", content: "Candidates Dashboard Page" },
  ];
}

export async function loader() {
  const candidates = await Candidate.find()
    .populate<{ educationId: any }>("educationId")
    .populate<{ userId: any }>("userId")
    .lean();
  return candidates;
}

export default function Admin({ loaderData }: Route.ComponentProps) {
  const candidates = loaderData;
  const [emailsCopied, setEmailsCopied] = useState<boolean>(false);
  const [checkboxesCopied, setCheckboxesCopied] = useState<boolean>(false);
  const [checkedEmails, setCheckedEmails] = useState<string[]>([]);

  // Function to gather all candidate emails and copy them to the clipboard
  const gatherAllEmails = () => {
    const emails = candidates
      .map((candidate: any) => candidate.userId?.email)
      .filter((email: string | undefined) => email !== undefined);
    navigator.clipboard
      .writeText(emails.join(", "))
      .then(() => {
        setEmailsCopied(true);
        setTimeout(() => setEmailsCopied(false), 2500);
      })
      .catch((err) => console.error("Could not copy emails: ", err));
  };

  // Function to gather checked candidate emails and copy them to the clipboard
  const gatherCheckedBoxes = () => {
    navigator.clipboard
      .writeText(checkedEmails.join(", "))
      .then(() => {
        setCheckboxesCopied(true);
        setTimeout(() => setCheckboxesCopied(false), 2500);
      })
      .catch((err) => console.error("Could not copy checked emails: ", err));
  };

  // Toggle a candidate email in the checkedEmails array based on whether it's checked or not
  const handleCheck = (email: string, checked: boolean) => {
    if (checked) {
      if (!checkedEmails.includes(email)) {
        setCheckedEmails([...checkedEmails, email]);
      }
    } else {
      setCheckedEmails(checkedEmails.filter((e) => e !== email));
    }
  };

  return (
    <div className="p-6 w-full h-full">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Candidate</h1>
      <div className="flex gap-2">
        <Button onClick={gatherCheckedBoxes}>
          {checkboxesCopied
            ? "Checkbox emails Copied!"
            : "Gather Checked Emails"}
        </Button>
        <Button onClick={gatherAllEmails}>
          {emailsCopied ? "Emails Copied!" : "Gather All Emails"}
        </Button>
      </div>
      <Input className="my-4" />
      <div className="flex justify-between gap-4 my-4">
        <Select>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Educations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All educations</SelectItem>
            <SelectItem value="mmd">Multimediedesigner</SelectItem>
            <SelectItem value="dicon">Digital Concept Development</SelectItem>
            <SelectItem value="web">Web Development</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Users" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="public">Public</SelectItem>
            <SelectItem value="private">Private</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Jobtypes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="partime">Part Time</SelectItem>
            <SelectItem value="fulltime">Full time</SelectItem>
            <SelectItem value="intern">Internship</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-left">Select</TableHead>
            <TableHead className="pl-1">Name</TableHead>
            <TableHead>Education</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {candidates.map((candidate: any) => (
            <TableRow key={candidate.userId?.email}>
              <TableCell>
                <Checkbox
                  checked={checkedEmails.includes(candidate.userId?.email)}
                  onCheckedChange={(checked) =>
                    handleCheck(candidate.userId?.email, Boolean(checked))
                  }
                />
              </TableCell>
              <TableCell className="font-medium p-4 pl-1">
                {candidate.userId?.firstName} {candidate.userId?.lastName}
              </TableCell>
              <TableCell>
                {candidate.educationId
                  ? candidate.educationId.title ||
                    candidate.educationId.toString()
                  : "N/A"}
              </TableCell>
              <TableCell>{candidate.userId?.email}</TableCell>
              <TableCell>
                <DeleteUserForm
                  userId={objectIdToString(candidate.userId?._id)}
                  prev={`${candidate.userId?.firstName} ${candidate.userId?.lastName}`}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
