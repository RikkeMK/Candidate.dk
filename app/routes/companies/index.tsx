import type { LoaderFunctionArgs } from "react-router";
import {
  useLoaderData,
  Form,
  useRouteError,
  isRouteErrorResponse,
} from "react-router";
import Recruiter from "~/db/models/Recruiter";
import { serialize } from "~/lib/serialize.server";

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
import CompanyCard from "~/components/recruiter/CompanyCard";
import type { Route } from "../admin/+types/companies";

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);

  // Search
  const rawSearch = url.searchParams.get("search") || "";
  const search = rawSearch.trim();

  const rawLocation = url.searchParams.get("workLocation") || "";
  const rawPostalCodes = url.searchParams.getAll("postalCode");
  const postalCodes = rawPostalCodes.filter((pc) => pc.trim() !== "");

  const sort = url.searchParams.get("sort") || "";

  const filter: any = {
    visible: true,
    blocked: false,
  };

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

  const companies = await Recruiter.find(filter)
    .sort(sortObj)
    .populate({ path: "matchAgent", populate: "skills" });

  // Transform and enrich the company data
  const enrichedCompanies = companies.map((company) => {
    // Determine employment type availability
    const employmentTypes = [];
    if (company.fullTime?.searching) employmentTypes.push("Full-Time");
    if (company.partTime?.searching) employmentTypes.push("Part-Time");

    // Determine internship details
    let internshipSeason = null;
    let internshipAvailable = company.internship?.searching;

    if (internshipAvailable && company.internship?.start) {
      const internshipStart = new Date(company.internship.start);
      const month = internshipStart.getMonth() + 1; // getMonth() is zero-indexed
      const day = internshipStart.getDate();

      // Check for Spring (January 1 to June 30)
      if (
        (month === 1 && day >= 1) ||
        (month > 1 && month < 7) ||
        (month === 6 && day <= 30)
      ) {
        internshipSeason = "Spring";
      }
      // Check for Fall (July 1 to December 31)
      else if (
        (month === 7 && day >= 1) ||
        (month > 7 && month < 13) ||
        (month === 12 && day <= 31)
      ) {
        internshipSeason = "Fall";
      }
    }

    return {
      _id: company._id,
      companyName: company.companyName,
      companyImage: company.companyImage,
      address: company.address,
      employmentTypes,
      internshipAvailable,
      internshipSeason,
      workLocation: company.workLocation,
      description: company.description,
      skills: company.matchAgent?.flatMap((agent) => agent.skills) || [],
    };
  });

  return serialize({ companies: enrichedCompanies });
}

export default function FindCompaniesPage({
  loaderData,
}: Route.ComponentProps) {
  const { companies } = loaderData;
  return (
    <main className="m-2 max-w-6xl md:mx-auto">
      <h1 className="py-6 text-2xl font-bold">Find companies</h1>

      <Form
        method="get"
        className="mb-3 grid-cols-2 space-y-4 rounded-lg md:grid md:gap-4 md:space-y-0 lg:grid-cols-4"
      >
        {/* 1) "search" field */}
        <div>
          <Label htmlFor="search">Search (Name, City, etc.)</Label>
          <Input name="search" id="search" placeholder="Type a keyword..." />
        </div>

        <div>
          <Label htmlFor="workLocation">Work location</Label>
          <Select name="workLocation">
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any</SelectItem>
              <SelectItem value="onsite">Onsite</SelectItem>
              <SelectItem value="remote">Remote</SelectItem>
              <SelectItem value="hybrid">Hybrid</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="postalCode">Postal code</Label>
          <Input name="postalCode" id="postalCode" placeholder="E.g. 8000" />
        </div>

        {/* 4) Sorting (Optional) */}
        <div>
          <Label htmlFor="sort">Sorting</Label>

          <Select name="sort">
            <SelectTrigger className="w-full">
              <SelectValue placeholder="No Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No Sort</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="name">Name (A-Z)</SelectItem>
              <SelectItem value="zip">Postal Code</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button type="submit" className="max-w-fit">
          Apply Filters
        </Button>
      </Form>

      <p className="mb-2 w-full text-center text-sm font-semibold opacity-75">
        {companies.length} results
      </p>

      {/* Show the found companies */}
      <section className="grid gap-4">
        {companies.map((company) => (
          <CompanyCard company={company} />
        ))}
      </section>
    </main>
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
