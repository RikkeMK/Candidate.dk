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
import User, { type UserType } from "~/db/models/User";
import type { Route } from "./+types/candidates";
import DeleteUserForm from "~/components/DeleteUserForm";
import { objectIdToString } from "~/lib/objectId";
import Candidate from "~/db/models/Candidate";
import type { EducationType } from "~/db/models/Education";

export async function loader() {
  const candidates = await Candidate.find()
    .populate<{ educationId: EducationType }>("educationId")
    .populate<{ userId: UserType }>("userId")
    .lean();

  return candidates;
}

export default function Admin({ loaderData }: Route.ComponentProps) {
  const candidates = loaderData;
  return (
    <div className="h-full w-full p-6">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Candidate</h1>
      <div className="flex gap-2">
        <Button>Gather Checked Emails</Button>
        <Button>Gather All Emails</Button>
      </div>
      <Input className="my-4" />

      <div className="my-4 flex justify-between gap-4">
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
            <TableHead>Name</TableHead>
            <TableHead>Education</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {candidates.map((candidate) => (
            <TableRow key={objectIdToString(candidate._id)}>
              <TableCell className="p-4 font-medium">
                {candidate.userId?.firstName} {candidate.userId?.lastName}
              </TableCell>
              <TableCell>{candidate.educationId?.title}</TableCell>
              <TableCell>{candidate.userId?.email}</TableCell>
              <DeleteUserForm
                userId={objectIdToString(candidate._id)}
                prev={
                  candidate.userId?.firstName + " " + candidate.userId?.lastName
                }
              ></DeleteUserForm>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
