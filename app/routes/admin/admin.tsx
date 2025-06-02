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
import { createDateFilter } from "../../utils/admin/createDateFilter";
import Snapshots from "~/db/models/Snapshots";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Admin" },
    { name: "description", content: "Admin Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);

  // pull the dates from the URL
  const url = new URL(request.url);
  const from = url.searchParams.get("from") as string;
  const to = url.searchParams.get("to") as string;

  // functions to get the right snapshots based on the date:

  // find a single snapshot of this date or older if it does not exist
  async function getSnapshotFromDate(date: string | null) {
    if (!date) {
      throw new Error("No date value was given to the snapshot fetcher");
    }
    const formattedDate = new Date(date);
    const snapshot = await Snapshots.find({
      time: { $gte: formattedDate },
    })
      .sort({ lastModified: -1 })
      .limit(1)
      .lean();
    return snapshot;
  }

  async function getSnapshotTo(date: string | null) {
    if (!date) {
      const snapshot = await Snapshots.find()
        .sort({ lastModified: -1 })
        .limit(1)
        .lean();
      return snapshot;
    } else {
      const snapshot = await getSnapshotFromDate(date);
      return snapshot;
    }
  }

  async function getSnapshotFrom(date: string | null) {
    if (!date) {
      const snapshot = await Snapshots.find({
        time: {
          $lte: new Date(new Date() - 7 * 24 * 60 * 60 * 1000),
        },
      })
        .limit(1)
        .lean();
      return snapshot;
    } else {
      const snapshot = await getSnapshotFromDate(date);
      return snapshot;
    }
  }

  console.log(from);
  console.log(to);

  const snapshotFrom = await getSnapshotFrom(from);
  const snapshotTo = await getSnapshotTo(to);

  // console.log("FROM SNAPHOT:", snapshotFrom);
  // console.log("TO SNAPHOT:", snapshotTo);

  // if no URL parameters for a date range are selected, select the latest snapshot, and compare it to 1 week ago

  const dateFilter = createDateFilter(request);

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
    if (Object.keys(dateFilter).length > 0) {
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
    snapshotFrom,
    snapshotTo,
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
    snapshotFrom,
    snapshotTo,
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
        <div className="mb-4 flex flex-col items-center justify-between gap-4 md:flex-row md:items-end">
          <div className="w-full md:w-1/2">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview" className="text-base md:text-lg">
                Overview
              </TabsTrigger>
              <TabsTrigger value="candidates" className="text-base md:text-lg">
                Candidates
              </TabsTrigger>
              <TabsTrigger value="recruiters" className="text-base md:text-lg">
                Recruiters
              </TabsTrigger>
            </TabsList>
          </div>
          <AdminDatePicker />
        </div>

        <TabsContent value="overview">
          <OverviewContent
            snapshotFrom={snapshotFrom[0]}
            snapshotTo={snapshotTo[0]}
          />
        </TabsContent>

        <TabsContent value="candidates">
          <CandidatesContent
            snapshotFrom={snapshotFrom[0]}
            snapshotTo={snapshotTo[0]}
            educationStats={educationStats}
            contactedEducations={contactedEducations}
          />
        </TabsContent>

        <TabsContent value="recruiters">
          <RecruitersContent
            totalCompanies={snapshotTo[0].recruiters.count}
            prev={snapshotFrom[0].recruiters.count}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
