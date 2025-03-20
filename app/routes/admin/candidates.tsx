import type { Route } from "../../+types/root";
import { users } from "../../dummydata/adminData";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";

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
  const users = loaderData;

  return (
    <div className="p-6 w-full h-full">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Candidate</h1>
      <Button>Gather Checked Emails</Button>
      <Button>Gather All Emails</Button>
      <Input />

      <div className="flex justify-between gap-4">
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

      <ul className="space-y-2">
        {users.map((user: User) => (
          <li
            key={user.email}
            className="bg-white p-4 rounded shadow flex items-center justify-between"
          >
            <div>
              <span className="font-semibold">
                {user.firstname} {user.lastname}
              </span>
              <span className="text-gray-600 ml-2">- {user.education}</span>
            </div>
            <span className="text-sm text-gray-500">{user.email}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
