import type { MetaArgs } from "react-router";
import type { Route } from "../+types/home";
import { verifyAdmin } from "~/services/auth.server";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Admin" },
    { name: "description", content: "Admin Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await verifyAdmin(request);
}

export default function Admin() {
  return (
    <div>
      <h1>Dashboard goes here</h1>
    </div>
  );
}
