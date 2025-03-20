import type { Route } from "../../+types/root";
import { users } from "../../dummydata/adminData";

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
      <h1 className="text-2xl font-bold text-gray-800 mb-4">CANDIDATE</h1>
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
