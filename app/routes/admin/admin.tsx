import { Form, type MetaArgs } from "react-router";
import { requireAdmin } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import Recruiter from "~/db/models/Recruiter";
import ContactLog from "~/db/models/ContactLog";
import type { Route } from "./+types/admin";
import Heading1 from "~/components/typography/Heading1";
import { AdminDatePicker } from "~/components/admin/DatePicker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { OverviewContent } from "~/components/admin/OverviewContent";
import { CandidatesContent } from "~/components/admin/CandidatesContent";
import { RecruitersContent } from "~/components/admin/RecruitersContent";
import Paragraph from "~/components/typography/Paragraph";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Admin" },
    { name: "description", content: "Admin Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);

  // Get date range parameters from URL
  const url = new URL(request.url);
  const fromParam = url.searchParams.get("from");
  const toParam = url.searchParams.get("to");

  // Create MongoDB date filter if date parameters exist
  let dateFilter = {};

  if (fromParam || toParam) {
    dateFilter = {};

    // Add start date to filter if provided
    if (fromParam) {
      const fromDate = new Date(fromParam);
      fromDate.setHours(0, 0, 0, 0); // Start of day
      dateFilter = { ...dateFilter, $gte: fromDate };
    }

    // Add end date to filter if provided
    if (toParam) {
      const toDate = new Date(toParam);
      toDate.setHours(23, 59, 59, 999); // End of day
      dateFilter = { ...dateFilter, $lte: toDate };
    }
  }

  // Fetch candidate statistics
  const totalCandidates = await Candidate.countDocuments();
  const publicCandidates = await Candidate.countDocuments({ visible: true });
  const privateCandidates = await Candidate.countDocuments({ visible: false });

  // Fetch education statistics
  const educationStats = await Candidate.aggregate([
    {
      $lookup: {
        from: "educations",
        localField: "educationId",
        foreignField: "_id",
        as: "education",
      },
    },
    {
      $unwind: "$education",
    },
    {
      $group: {
        _id: "$educationId",
        title: { $first: "$education.title" },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { count: -1 },
    },
  ]);

  // Fetch job preference statistics
  const internshipCandidates = await Candidate.countDocuments({
    "internship.searching": true,
  });
  const partTimeCandidates = await Candidate.countDocuments({
    "partTime.searching": true,
  });
  const fullTimeCandidates = await Candidate.countDocuments({
    "fullTime.searching": true,
  });

  // Fetch company statistics
  const totalCompanies = await Recruiter.countDocuments();

  // Fetch contacted education statistics with date filtering
  let contactedEducations = [];
  try {
    // Define the type of filters we'll use to query contact logs
    interface ContactFilter {
      "profileSnapshot.education": { $exists: boolean };
      createdAt?: any; // Optional createdAt field for date filtering
    }

    // Define which contact logs we want to include in our results
    const contactFilters: ContactFilter = {
      "profileSnapshot.education": { $exists: true },
    };

    // Add date range to our filters if dates were selected
    if (fromParam || toParam) {
      contactFilters.createdAt = dateFilter;
    }

    contactedEducations = await ContactLog.aggregate([
      // Filter contact logs based on our criteria
      { $match: contactFilters },

      // Lookup education details
      {
        $lookup: {
          from: "educations",
          localField: "profileSnapshot.education",
          foreignField: "_id",
          as: "educationData",
        },
      },
      {
        $unwind: {
          path: "$educationData",
          preserveNullAndEmptyArrays: false,
        },
      },

      // Group by education and count
      {
        $group: {
          _id: "$educationData._id",
          channel: { $first: "$educationData.title" },
          count: { $sum: 1 },
        },
      },
    ]);
  } catch (error) {
    console.error("Error fetching contact education stats:", error);
  }

  return {
    totalCandidates,
    publicCandidates,
    privateCandidates,
    educationStats,
    internshipCandidates,
    partTimeCandidates,
    fullTimeCandidates,
    totalCompanies,
    contactedEducations,
  };
}

export default function Admin({ loaderData }: Route.ComponentProps) {
  const {
    totalCandidates,
    publicCandidates,
    privateCandidates,
    educationStats,
    internshipCandidates,
    partTimeCandidates,
    fullTimeCandidates,
    totalCompanies,
    contactedEducations,
  } = loaderData;

  return (
    <div className="p-6">
      <Heading1>Admin dashboard</Heading1>
      <Paragraph className="my-4">
        Welcome to the admin dashboard. Here you can find an overview of the
        platform's statistics.
      </Paragraph>

      <Tabs defaultValue="overview" className="w-full">
        <div className="mb-4 flex flex-row items-end justify-between">
          <div className="w-1/2">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview" className="text-md">
                Overview
              </TabsTrigger>
              <TabsTrigger value="candidates" className="text-md">
                Candidates
              </TabsTrigger>
              <TabsTrigger value="recruiters" className="text-md">
                Recruiters
              </TabsTrigger>
            </TabsList>
          </div>
          <AdminDatePicker />
        </div>

        <TabsContent value="overview">
          <OverviewContent
            totalCandidates={totalCandidates}
            publicCandidates={publicCandidates}
            privateCandidates={privateCandidates}
            totalCompanies={totalCompanies}
            contactedEducations={contactedEducations}
          />
        </TabsContent>

        <TabsContent value="candidates">
          <CandidatesContent
            internshipCandidates={internshipCandidates}
            partTimeCandidates={partTimeCandidates}
            fullTimeCandidates={fullTimeCandidates}
            educationStats={educationStats}
          />
        </TabsContent>

        <TabsContent value="recruiters">
          <RecruitersContent totalCompanies={totalCompanies} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
