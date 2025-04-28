import { useFetcher, type MetaArgs } from "react-router";
import { requireAdmin } from "~/services/auth.server";
import type { Route } from "./+types/recruiters.tsx";
import Recruiter from "~/db/models/Recruiter";
import { type UserType } from "~/db/models/User";
import DeleteUserForm from "~/components/DeleteUserForm";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { Switch } from "~/components/ui/switch";
import { Checkbox } from "~/components/ui/checkbox.js";
import { objectIdToString } from "~/lib/objectId.js";
import { useState } from "react";
import { Button } from "~/components/ui/button.js";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Recruiters" },
    { name: "description", content: "Recruiters Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);

  const recruiters = await Recruiter.find()
    .populate<{ userId: UserType }>("userId")
    .lean();
  return recruiters;
}

export default function Admin({ loaderData }: Route.ComponentProps) {
  const recruiters = loaderData;
  const visibilityFetcher = useFetcher();
  const [emailsCopied, setEmailsCopied] = useState<boolean>(false);
  const [checkboxesCopied, setCheckboxesCopied] = useState<boolean>(false);
  const [checkedEmails, setCheckedEmails] = useState<string[]>([]);

  const handleCheck = (email: string, checked: boolean) => {
    if (checked) {
      if (!checkedEmails.includes(email)) {
        setCheckedEmails([...checkedEmails, email]);
      }
    } else {
      setCheckedEmails(checkedEmails.filter((e) => e !== email));
    }
  };

  // Function to gather all recruiter emails and copy them to the clipboard
  const gatherAllEmails = () => {
    const emails = recruiters
      .map((recruiter: any) => recruiter.userId?.email)
      .filter((email: string | undefined) => email !== undefined);
    navigator.clipboard
      .writeText(emails.join(", "))
      .then(() => {
        setEmailsCopied(true);
        setTimeout(() => setEmailsCopied(false), 2500);
      })
      .catch((err) => console.error("Could not copy emails: ", err));
  };

  // Function to gather checked recruiter emails and copy them to the clipboard
  const gatherCheckedBoxes = () => {
    navigator.clipboard
      .writeText(checkedEmails.join(", "))
      .then(() => {
        setCheckboxesCopied(true);
        setTimeout(() => setCheckboxesCopied(false), 2500);
      })
      .catch((err) => console.error("Could not copy checked emails: ", err));
  };

  return (
    <div className="h-full w-full p-6">
      <div className="mb-4 flex flex-row place-content-between items-center">
        <h1 className="mb-4 text-2xl font-bold text-gray-800">Recruiters</h1>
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
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-left">Select</TableHead>
            <TableHead className="pl-1">Name</TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Visible</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        {recruiters.map((recruiter) => (
          <TableBody key={objectIdToString(recruiter._id)}>
            <TableRow>
              <TableCell className="w-[50px]">
                <Checkbox
                  checked={checkedEmails.includes(recruiter.userId?.email)}
                  onCheckedChange={(checked) =>
                    handleCheck(recruiter.userId?.email, Boolean(checked))
                  }
                />
              </TableCell>
              <TableCell className="pl-1">
                {`${recruiter.userId.firstName} ${recruiter.userId.lastName}`}
              </TableCell>
              <TableCell>{recruiter.companyName}</TableCell>
              <TableCell>{recruiter.userId.email}</TableCell>
              <TableCell>
                <Switch
                  checked={recruiter.visible}
                  onCheckedChange={(checked) => {
                    visibilityFetcher.submit(
                      {
                        visible: String(checked),
                      },
                      {
                        method: "post",
                        action: `/admin/toggle-visibility/${objectIdToString(
                          recruiter._id,
                        )}`,
                      },
                    );
                  }}
                />
              </TableCell>
              <TableCell>
                <DeleteUserForm
                  userId={objectIdToString(recruiter.userId._id)}
                  prev={`${recruiter.userId.firstName} ${recruiter.userId.lastName}`}
                />
              </TableCell>
            </TableRow>
          </TableBody>
        ))}
      </Table>
    </div>
  );
}
