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

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Companies" },
    { name: "description", content: "Companies Dashboard Page" },
  ];
}

export async function loader() {
  return Response.json(companies);
}

type Company = {
  name: string;
};

export default function Admin({ loaderData }: { loaderData: Company[] }) {
  const companies = loaderData;
  return (
    <div className="p-6 w-full h-full">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Companies</h1>
      <p className="flex text-gray-600 mb-4 gap-2">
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
