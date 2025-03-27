import type { LoaderFunctionArgs } from "react-router";
import {
  useLoaderData,
  Form,
  useRouteError,
  isRouteErrorResponse,
} from "react-router";
import Recruiter from "~/db/models/Recruiter";

import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);

  // Search
  const rawSearch = url.searchParams.get("search") || "";
  const search = rawSearch.trim();

  const rawLocation = url.searchParams.get("workLocation") || "";
  const rawPostalCodes = url.searchParams.getAll("postalCode");
  const postalCodes = rawPostalCodes.filter((pc) => pc.trim() !== "");

  const sort = url.searchParams.get("sort") || "";

  const filter: any = {};

  if (search) {
    filter.$or = [
      { companyName: { $regex: search, $options: "i" } },
      { "address.city": { $regex: search, $options: "i" } },
      { "address.street": { $regex: search, $options: "i" } },
    ];
  }

  if (rawLocation && rawLocation !== "any") {
    filter.workLocation = rawLocation;
  }

  if (postalCodes.length > 0) {
    filter["address.postalCode"] = { $in: postalCodes };
  }

  // Sort
  const sortObj: Record<string, 1 | -1> = {};
  switch (sort) {
    case "newest":
      sortObj.createdAt = -1;
      break;
    case "name":
      sortObj.companyName = 1;
      break;
    case "zip":
      sortObj["address.postalCode"] = 1;
      break;
  }

  const companies = await Recruiter.find(filter).sort(sortObj).exec();
  return Response.json({ companies });
}

export default function FindCompaniesPage() {
  const { companies } = useLoaderData() as {
    companies: Array<{
      _id: string;
      companyName: string;
      address?: { city?: string; postalCode?: string; street?: string };
    }>;
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Find Companies</h1>

      <Form method="get" className="space-y-4 mb-6">
        {/* 1) "search" field */}
        <div>
          <Label htmlFor="search">Search (Name, City, etc.)</Label>
          <Input name="search" id="search" placeholder="Type a keyword..." />
        </div>

        <Select name="workLocation">
          <SelectTrigger>
            <SelectValue placeholder="Any" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any</SelectItem>
            <SelectItem value="onsite">Onsite</SelectItem>
            <SelectItem value="remote">Remote</SelectItem>
            <SelectItem value="hybrid">Hybrid</SelectItem>
          </SelectContent>
        </Select>

        <div>
          <Label htmlFor="postalCode">Postal code</Label>
          <Input name="postalCode" id="postalCode" placeholder="E.g. 8000" />
        </div>

        {/* 4) Sorting (Optional) */}
        <Select name="sort">
          <SelectTrigger>
            <SelectValue placeholder="No Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No Sort</SelectItem>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="name">Name (A-Z)</SelectItem>
            <SelectItem value="zip">Postal Code</SelectItem>
          </SelectContent>
        </Select>

        <Button type="submit">Apply Filter</Button>
      </Form>

      {/* Show the found companies */}
      <section className="grid gap-4">
        {companies.map((company) => (
          <div key={company._id} className="border p-4 rounded">
            <h2 className="font-bold text-lg">{company.companyName}</h2>
            <p className="text-sm">
              {company.address?.city} {company.address?.postalCode}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}

/**
 * ERROR BOUNDARY (optional)
 * Renders if the loader throws an error (e.g. DB error).
 */
export function ErrorBoundary() {
  const error = useRouteError();
  if (isRouteErrorResponse(error)) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-bold">
          {error.status} {error.statusText}
        </h1>
        <p>{error.data}</p>
      </div>
    );
  }
  if (error instanceof Error) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-bold text-red-500">
          {error.name}: {error.message}
        </h1>
        <pre>{error.stack}</pre>
      </div>
    );
  }
  return <div className="p-6">An unknown error occurred.</div>;
}
