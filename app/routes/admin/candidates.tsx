import { useState, useEffect } from "react";
import type { Route } from "../../+types/root";
import { users } from "../../dummydata/adminData";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Skeleton } from "~/components/ui/skeleton";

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

  const SkeletonRow = () => (
    <TableRow>
      <TableCell>
        <Skeleton className="h-4 w-[200px]" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-[150px]" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-[250px]" />
      </TableCell>
    </TableRow>
  );

  return (
    <div className="p-6 w-full h-full">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Candidate</h1>
      <Button>Gather Checked Emails</Button>
      <Button>Gather All Emails</Button>
      <Input />

      <div className="flex justify-between gap-4 mb-4"></div>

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
                  <TableCell className="font-medium">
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
