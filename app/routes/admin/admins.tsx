import type { MetaArgs } from "react-router";
import type { Route } from "./+types/admins";
import { requireAdmin } from "~/services/auth.server";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Admins" },
    { name: "description", content: "Admins Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
}

export default function AdminUsersDashboard() {
  return (
    <div>
      <h1>Hello there</h1>
    </div>
  );
}
