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
    <div>
      <h1>CANDIDATEJdhskjdfhksdjfh</h1>
      <ul>
        {users.map((user: User) => (
          <li key={user.email}>
            {user.firstname} {user.lastname} - {user.education}
          </li>
        ))}
      </ul>
    </div>
  );
}
