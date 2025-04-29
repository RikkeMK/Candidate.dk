import type { MetaArgs } from "react-router";
import type { Route } from "../+types/home";
import { requireAdmin } from "~/services/auth.server";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Admin" },
    { name: "description", content: "Admin Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
}

export default function Admin() {
  return (
    <div>
      <h1>Dashboard goes here</h1>
    </div>
  );
}
