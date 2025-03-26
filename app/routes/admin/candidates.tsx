import { useState, useEffect } from "react";
import { users } from "../../dummydata/adminData";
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
import { SkeletonRow } from "~/components/SkeletonRow";

export async function loader() {
  return Response.json(users);
}

type User = {
  email: string;
  firstname: string;
  lastname: string;
  education: string;
};

export default function Admin({ loaderData }: { loaderData: User[] }) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setUsers(loaderData);
      setLoading(false);
    }, 500);
  }, [loaderData]);

  return (
    <div className="p-6 w-full h-full">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Candidate</h1>
      <div className="flex gap-2">
        <Button>Gather Checked Emails</Button>
        <Button>Gather All Emails</Button>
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
            <TableHead>Name</TableHead>
            <TableHead>Education</TableHead>
            <TableHead>Email</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading
            ? Array(5)
                .fill(0)
                .map((_, index) => <SkeletonRow key={index} />)
            : users.map((user: User) => (
                <TableRow key={user.email}>
                  <TableCell className="font-medium p-4">
                    {user.firstname} {user.lastname}
                  </TableCell>
                  <TableCell>{user.education}</TableCell>
                  <TableCell>{user.email}</TableCell>
                </TableRow>
              ))}
        </TableBody>
      </Table>
    </div>
  );
}
