import { companies } from "../../dummydata/adminData";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import type { MetaArgs } from "react-router";
import { requireAdmin } from "~/services/auth.server";
import type { Route } from "./+types/companies";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Companies" },
    { name: "description", content: "Companies Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);

  return Response.json(companies);
}

type Company = {
  name: string;
};

export default function Admin({ loaderData }: { loaderData: Company[] }) {
  const companies = loaderData;
  return (
    <div className="h-full w-full p-6">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Companies</h1>
      <p className="mb-4 flex gap-2 text-gray-600">
        Total Companies: {companies.length}
      </p>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Company Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {companies.map((company: Company) => (
            <TableRow key={company.name}>
              <TableCell>{company.name}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
