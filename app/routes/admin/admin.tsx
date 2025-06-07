import type { MetaArgs } from "react-router";
import { requireAdmin } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import Recruiter from "~/db/models/Recruiter";
import ContactLog from "~/db/models/ContactLog";
import SearchLog from "~/db/models/SearchLog";
import type { Route } from "./+types/admin";
import Heading1 from "~/components/typography/Heading1";
import { AdminDatePicker } from "~/components/admin/DatePicker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { OverviewContent } from "~/components/admin/OverviewContent";
import { CandidatesContent } from "~/components/admin/CandidatesContent";
import { RecruitersContent } from "~/components/admin/RecruitersContent";
import Paragraph from "~/components/typography/Paragraph";
import ProfileHideReasonLog from "~/db/models/ProfileHideReasonLog";
import { createDateFilter } from "../../utils/admin/createDateFilter";
import { getProfileFillStats } from "~/utils/admin/getProfileFillStats";
import { calculatePreviousPeriodFilter } from "~/utils/admin/calculatePreviousPeriodFilter";
import Snapshots from "~/db/models/Snapshots";
import snapshotZero from "~/db/fallback-data/snapshotZero.json";
import ViewLog from "~/db/models/ViewLog";
import { getTopViewedCandidates } from "~/utils/admin/getTopViewedCandidates";
import { getTopContactedCandidates } from "~/utils/admin/getTopContactedCandidates";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Admin" },
    { name: "description", content: "Admin Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);

  // pull the dates from the URL
  const reqUrl = new URL(request.url);
  const from = reqUrl.searchParams.get("from") as string;
  const to = reqUrl.searchParams.get("to") as string;

  // functions to get the right snapshots based on the date:
  async function getFromDate(date: string) {
    if (!date) {
      return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); //default fallback set to 1 week ago
    } else {
      return new Date(date);
    }
  }

  async function getToDate(date: string) {
    if (!date) {
      return new Date(Date.now());
    } else {
      return new Date(date);
    }
  }
  const toDate = await getToDate(to);
  const fromDate = await getFromDate(from);

  // remove 3 hours from the oldest date - accounts for daylight savings time and snapshot creation time
  fromDate.setHours(fromDate.getHours() - 3);
  // add 3 hours to the newest date - same reasons as above
  toDate.setHours(toDate.getHours() + 3);

  //get a snapshot array from the calculated dates
  const snapshotArray = await Snapshots.find({
    time: { $gte: fromDate, $lte: toDate },
  })
    .sort({ time: 1 })
    .lean();

  // initialize variables so they can be reassigned in scope of the if/else check below
  let snapshotFrom;
  let snapshotTo;

  // if there are no snapshots in the selected time period, fallback to the oldest to not break components
  if (!snapshotArray.length) {
    const fallbackSnapshot = await Snapshots.find()
      .sort({ time: 1 })
      .limit(1)
      .lean();
    snapshotTo = fallbackSnapshot[0];
    snapshotFrom = fallbackSnapshot[fallbackSnapshot.length - 1];
  } else {
    snapshotFrom = snapshotArray[0];
    snapshotTo = snapshotArray[snapshotArray.length - 1];
  }

  if (!from) {
    snapshotFrom = snapshotZero;
    snapshotFrom.time = new Date(snapshotZero.time).toString();
  }

  const dateFilter = createDateFilter(request);
  const filterByDate =
    Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {};

  // Get job preference statistics by education
  let jobPreferencesByEducation = await Candidate.aggregate([
    {
      $match: {
        visible: true,
      },
    },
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
        educationTitle: { $first: "$education.title" },
        wantInternship: {
          $sum: {
            $cond: [{ $eq: ["$internship.searching", true] }, 1, 0],
          },
        },
        wantPartTime: {
          $sum: {
            $cond: [{ $eq: ["$partTime.searching", true] }, 1, 0],
          },
        },
        wantFullTime: {
          $sum: {
            $cond: [{ $eq: ["$fullTime.searching", true] }, 1, 0],
          },
        },
        totalCandidates: { $sum: 1 },
      },
    },
    {
      $sort: { totalCandidates: -1 },
    },
  ]);

  const reasonStats = await ProfileHideReasonLog.aggregate([
    {
      $match: {
        reason: {
          $in: [
            "found internship/job through candidate",
            "found internship/job elsewhere",
          ],
        },
        ...filterByDate, // Add date filtering here
      },
    },
    {
      $group: {
        _id: "$reason",
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        reason: {
          $switch: {
            branches: [
              {
                case: {
                  $eq: ["$_id", "found internship/job through candidate"],
                },
                then: "Candidate.dk",
              },
              {
                case: { $eq: ["$_id", "found internship/job elsewhere"] },
                then: "Elsewhere",
              },
            ],
            default: "$_id",
          },
        },
        count: 1,
      },
    },
    {
      $sort: { count: -1 },
    },
  ]);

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
      ...filterByDate, // Apply date filter if provided
    };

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
  // Fetch profile completeness vs contact data
  let contactRateByCompletionLevel = [];
  try {
    contactRateByCompletionLevel = await ContactLog.aggregate([
      // match date filter if provided
      { $match: filterByDate },
      // Group by candidateId to count contacts per candidate
      {
        $group: {
          _id: "$candidateId",
          contactCount: { $sum: 1 },
          // Take the most recent profile snapshot's completion percentage
          completionPercentage: {
            $last: "$profileSnapshot.completionPercentage",
          },
        },
      },
      // Create buckets for completion percentages
      {
        $project: {
          contactCount: 1,
          completionBucket: {
            $switch: {
              branches: [
                {
                  case: { $lte: ["$completionPercentage", 25] },
                  then: "0-25%",
                },
                {
                  case: { $lte: ["$completionPercentage", 50] },
                  then: "26-50%",
                },
                {
                  case: { $lte: ["$completionPercentage", 75] },
                  then: "51-75%",
                },
                {
                  case: { $lte: ["$completionPercentage", 100] },
                  then: "76-100%",
                },
              ],
              default: "Unknown",
            },
          },
        },
      },
      // Group by bucket to calculate average
      {
        $group: {
          _id: "$completionBucket",
          averageContacts: { $avg: "$contactCount" },
          candidateCount: { $sum: 1 },
        },
      },
      // Sort by bucket order
      {
        $sort: {
          _id: 1,
        },
      },
    ]);
  } catch (error) {
    console.error("Error fetching profile completion impact data:", error);
  }

  // Use utility function to get profile fill stats
  const profileFillStats = await getProfileFillStats(dateFilter);

  // Fetch profile view statistics
  let viewLogStats = [];
  try {
    viewLogStats = await ViewLog.aggregate([
      // match date filter if provided
      { $match: filterByDate },
      // Group by date and count views
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d", // ISO format for sorting
              date: "$createdAt",
            },
          },
          views: { $sum: 1 },
          // Store the full date for formatting
          fullDate: { $first: "$createdAt" },
        },
      },
      // Sort by date ascending (works properly with ISO format)
      {
        $sort: { _id: 1 },
      },
      // Reshape and format for the chart
      {
        $project: {
          _id: 0,
          // Format the date for display as "Jan 01"
          date: {
            $dateToString: {
              format: "%b %d",
              date: "$fullDate",
            },
          },
          // Keep the original date as a hidden sort key
          sortDate: "$_id",
          views: 1,
        },
      },
    ]);
  } catch (error) {
    console.error("Error fetching view log statistics:", error);
  }

  // Count unique recruiters who have viewed candidate profiles
  let uniqueRecruiterViews = 0;
  try {
    uniqueRecruiterViews = await ViewLog.distinct(
      "recruiterId",
      filterByDate,
    ).then((arr) => arr.length);
  } catch (error) {
    console.error("Error fetching unique recruiter views:", error);
  }

  // Count contacted candidates
  let contactedCandidates = 0;
  try {
    contactedCandidates = await ContactLog.distinct(
      "candidateId",
      filterByDate,
    ).then((arr) => arr.length);
  } catch (error) {
    console.error("Error fetching contacted candidates:", error);
  }

  // Create previous period filter by calculating a comparable time frame
  const prevPeriodFilter = calculatePreviousPeriodFilter(
    dateFilter,
    snapshotFrom,
    snapshotTo,
  );

  // Get previous period view log statistics
  let prevViewLogStats = [];
  try {
    prevViewLogStats = await ViewLog.aggregate([
      { $match: prevPeriodFilter },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
          },
          views: { $sum: 1 },
        },
      },
    ]);
  } catch (error) {
    console.error("Error fetching previous view log statistics:", error);
  }

  // Calculate total views for previous period
  const prevTotalViews = prevViewLogStats.reduce(
    (sum, item) => sum + item.views,
    0,
  );

  // Get previous unique recruiter views count
  let prevUniqueRecruiterViews = 0;
  try {
    prevUniqueRecruiterViews = await ViewLog.distinct(
      "recruiterId",
      prevPeriodFilter,
    ).then((arr) => arr.length);
  } catch (error) {
    console.error("Error fetching previous unique recruiter views:", error);
  }
  // Get previous contacted candidates count
  let prevContactedCandidates = 0;
  try {
    prevContactedCandidates = await ContactLog.distinct(
      "candidateId",
      prevPeriodFilter,
    ).then((arr) => arr.length);
  } catch (error) {
    console.error("Error fetching previous contacted candidates:", error);
  }

  // Get Filter used in search logs
  // Fetch top filters
  let topSkills = [];
  let topPrograms = [];
  let topEducations = [];

  try {
    topSkills = await SearchLog.aggregate([
      { $match: filterByDate },
      { $unwind: "$skills" },
      {
        $group: {
          _id: "$skills",
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "skills",
          localField: "_id",
          foreignField: "_id",
          as: "skill",
        },
      },
      { $unwind: "$skill" },
      {
        $project: {
          _id: 0,
          name: "$skill.title", //
          count: 1,
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    topPrograms = await SearchLog.aggregate([
      { $match: filterByDate },
      { $unwind: "$programs" },
      {
        $group: {
          _id: "$programs",
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "programs",
          localField: "_id",
          foreignField: "_id",
          as: "program",
        },
      },
      { $unwind: "$program" },
      {
        $project: {
          _id: 0,
          name: "$program.title",
          count: 1,
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    topEducations = await SearchLog.aggregate([
      { $match: filterByDate },
      { $unwind: "$educations" },
      {
        $group: {
          _id: "$educations",
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "educations",
          localField: "_id",
          foreignField: "_id",
          as: "education",
        },
      },
      { $unwind: "$education" },
      {
        $project: {
          _id: 0,
          name: "$education.title",
          count: 1,
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);
  } catch (error) {
    console.error("Error fetching top search filters:", error);
  }

  // Create a map for quick lookup of top education counts
  const topEducationMap = new Map(topEducations.map((e) => [e.name, e.count]));
  // Fetch all educations to ensure we have a complete list
  const allEducations = await Candidate.db
    .collection("educations")
    .find({})
    .project({ _id: 0, title: 1 })
    .toArray();

  //  Merge top educations with all educations to ensure all are represented + fallback to 0 count
  const topEducationsMerged = allEducations.map((edu) => ({
    name: edu.title,
    count: topEducationMap.get(edu.title) ?? 0,
  }));
  // Sort and limit to top 10 educations
  topEducations = topEducationsMerged
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  let searchModeStats: { mode: string; count: number }[] = [];

  try {
    const [res] = await SearchLog.aggregate([
      { $match: filterByDate },
      {
        $group: {
          _id: null,
          bookmarked: {
            $sum: { $cond: [{ $eq: ["$bookmarked", true] }, 1, 0] },
          },
          newOnly: {
            $sum: { $cond: [{ $eq: ["$newOnly", true] }, 1, 0] },
          },
          anonymous: {
            $sum: { $cond: [{ $eq: ["$anonymous", true] }, 1, 0] },
          },
        },
      },
    ]);

    searchModeStats = [
      { mode: "Bookmarked", count: res?.bookmarked ?? 0 },
      { mode: "New", count: res?.newOnly ?? 0 },
      { mode: "Anonymous", count: res?.anonymous ?? 0 },
    ];
  } catch (error) {
    console.error("Error aggregating search mode stats:", error);
  }

  // Get the top 5 most viewed candidates
  const topViewedCandidates = await getTopViewedCandidates(filterByDate, 5);

  // Get the top 5 most contacted candidates
  const topContactedCandidates = await getTopContactedCandidates(
    filterByDate,
    5,
  );

  return {
    snapshotFrom,
    snapshotTo,
    snapshotArray,
    educationStats,
    totalCompanies,
    reasonStats,
    jobPreferencesByEducation,
    contactedEducations,
    contactRateByCompletionLevel,
    profileFillStats,
    topViewedCandidates,
    topContactedCandidates,
    viewLogStats,
    uniqueRecruiterViews,
    prevTotalViews,
    prevUniqueRecruiterViews,
    contactedCandidates,
    prevContactedCandidates,
    topSkills,
    topPrograms,
    topEducations,
    searchModeStats,
  };
}

export default function Admin({ loaderData }: Route.ComponentProps) {
  const {
    snapshotFrom,
    snapshotTo,
    snapshotArray,
    educationStats,
    reasonStats,
    jobPreferencesByEducation,
    contactedEducations,
    contactRateByCompletionLevel,
    profileFillStats,
    viewLogStats,
    uniqueRecruiterViews,
    prevTotalViews,
    prevUniqueRecruiterViews,
    contactedCandidates,
    prevContactedCandidates,
    topSkills,
    topPrograms,
    topEducations,
    topViewedCandidates,
    topContactedCandidates,
    searchModeStats,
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
            snapshots={snapshotArray}
            snapshotFrom={snapshotFrom}
            snapshotTo={snapshotTo}
            topViewedCandidates={topViewedCandidates}
            topContactedCandidates={topContactedCandidates}
          />
        </TabsContent>

        <TabsContent value="candidates">
          <CandidatesContent
            snapshotFrom={snapshotFrom}
            snapshotTo={snapshotTo}
            educationStats={educationStats}
            reasonStats={reasonStats}
            contactedEducations={contactedEducations}
            contactRateByCompletionLevel={contactRateByCompletionLevel}
            profileFillStats={profileFillStats}
            jobPreferencesByEducation={jobPreferencesByEducation}
          />
        </TabsContent>
        <TabsContent value="recruiters">
          <RecruitersContent
            totalCompanies={snapshotTo.recruiters.count}
            prev={snapshotFrom.recruiters.count}
            viewLogStats={viewLogStats}
            uniqueRecruiterViews={uniqueRecruiterViews}
            prevTotalViews={prevTotalViews}
            prevUniqueRecruiterViews={prevUniqueRecruiterViews}
            contactedCandidates={contactedCandidates}
            prevContactedCandidates={prevContactedCandidates}
            topSkills={topSkills}
            topPrograms={topPrograms}
            topEducations={topEducations}
            searchModeStats={searchModeStats}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
