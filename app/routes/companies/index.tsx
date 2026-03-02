import type { LoaderFunctionArgs } from "react-router";
import {
  useLoaderData,
  useRouteError,
  isRouteErrorResponse,
  useSearchParams,
} from "react-router";
import Recruiter from "~/db/models/Recruiter";

import CompanyCard from "~/components/recruiter/CompanyCard";
import SearchControls from "~/components/SearchControls";
import CompanyFilterSidebar from "~/components/CompanyFilterSidebar";

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);

  // Search
  const rawSearch = url.searchParams.get("q") || "";
  const search = rawSearch.trim();

  const rawLocation = url.searchParams.get("workLocation") || "any";
  const rawPostalCodes = url.searchParams.getAll("postalCode");
  const postalCodes = rawPostalCodes.filter((pc) => pc.trim() !== "");

  const employmentType = url.searchParams.get("employmentType");
  const sort = url.searchParams.get("sort") || "none";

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

  // Employment Type Filter
  if (employmentType === "interns") {
    filter["internship.searching"] = true;
  } else if (employmentType === "part-time") {
    filter["partTime.searching"] = true;
  } else if (employmentType === "full-time") {
    filter["fullTime.searching"] = true;
  }

  // Sort
  const sortObj: Record<string, 1 | -1> = {};
  if (sort && sort !== "none") {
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
  }

  const companies = await Recruiter.find(filter)
    .sort(sortObj)
    .populate({ path: "userId", select: "avatar" })
    .populate({ path: "matchAgent", populate: "skills" })
    .lean();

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

    const userId = company.userId as { avatar?: string } | null | undefined;
    const imageUrl = company.companyImage || userId?.avatar || "";

    return {
      _id: company._id,
      companyName: company.companyName,
      companyImage: imageUrl,
      address: company.address,
      employmentTypes,
      internshipAvailable,
      internshipSeason,
      workLocation: company.workLocation,
      description: company.description,
      skills: company.matchAgent?.flatMap((agent) => agent.skills) || [],
    };
  });

  return Response.json({ companies: enrichedCompanies });
}

export default function FindCompaniesPage({
  loaderData,
}: {
  loaderData: { companies: any[] };
}) {
  const { companies } = loaderData;
  const [searchParams] = useSearchParams();

  return (
    <main className="min-h-screen">
      <div className="mt-28 flex flex-row gap-6 py-8 sm:px-6 md:px-10 lg:px-20 xl:px-40 2xl:px-60">
        <div className="styled-scrollbar pb-8 md:sticky md:top-10 md:h-[calc(100vh-2.5rem)] md:w-1/3 md:overflow-y-auto">
          <CompanyFilterSidebar currentFilters={searchParams} />
        </div>
        <div className="w-full">
          {/* Employment Type functionality is not implemented yet */}
          <SearchControls
            currentFilters={searchParams}
            showEmploymentType={true}
            showAnonymous={false}
          />

          <div className="mt-6 pb-6">
            {companies.length === 0 ? (
              <div className="rounded-lg bg-gray-50 p-8 text-center text-gray-600">
                <h3 className="mb-2 text-lg font-medium">
                  No companies available
                </h3>
                <p>There are currently no companies matching your filters.</p>
              </div>
            ) : (
              <>
                <p className="mb-4 text-sm font-medium text-slate-600">
                  <span className="text-lg font-semibold text-slate-900">
                    {companies.length}
                  </span>{" "}
                  results found
                </p>
                <section className="grid gap-6">
                  {companies.map((company: any) => (
                    <CompanyCard key={company._id} company={company} />
                  ))}
                </section>
              </>
            )}
          </div>
        </div>
      </div>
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
