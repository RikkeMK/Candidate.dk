import { useState, useEffect } from "react";
import { companies } from "../../dummydata/adminData";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { SkeletonRow } from "~/components/SkeletonRow";
import { LoaderCircle } from "lucide-react";

export async function loader() {
  return Response.json(companies);
}

type Company = {
  name: string;
};

export default function Admin({ loaderData }: { loaderData: Company[] }) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setCompanies(loaderData);
      setLoading(false);
    }, 500);
  }, [loaderData]);

  return (
    <div className="p-6 w-full h-full">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Companies</h1>
      <p className="flex text-gray-600 mb-4 gap-2">
        Total Companies:{" "}
        {loading ? <LoaderCircle className="animate-spin" /> : companies.length}
      </p>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Company Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading
            ? Array(5)
                .fill(0)
                .map((_, index) => <SkeletonRow key={index} />)
            : companies.map((company: Company) => (
                <TableRow key={company.name}>
                  <TableCell>{company.name}</TableCell>
                </TableRow>
              ))}
        </TableBody>
      </Table>
    </div>
  );
}
