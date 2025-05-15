import type { MetaArgs } from "react-router";
import { requireAdmin } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import Recruiter from "~/db/models/Recruiter";
import { StatCard } from "~/components/admin/StatCard";
import {
  UsersIcon,
  EyeIcon,
  EyeOffIcon,
  BriefcaseIcon,
  GraduationCapIcon,
  BuildingIcon,
} from "lucide-react";
import type { Route } from "./+types/admin";
import Heading1 from "~/components/Heading1";
import { AdminDatePicker } from "~/components/admin/DatePicker";

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Admin" },
    { name: "description", content: "Admin Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);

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

  return {
    totalCandidates,
    publicCandidates,
    privateCandidates,
    educationStats,
    internshipCandidates,
    partTimeCandidates,
    fullTimeCandidates,
    totalCompanies,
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
  } = loaderData;

  return (
    <div className="p-6">
      <Heading1 title="Admin Dashboard" />
      <p className="my-4">
        Welcome to the admin dashboard. Here you can find an overview of the
        platform's statistics.
      </p>
      <div className="mb-4 flex flex-row items-end justify-between">
        <AdminTabs />
        <AdminDatePicker />
      </div>
      {/* Candidate Statistics */}
      <h2 className="mb-4 font-bold">Candidates</h2>
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard
          title="Candidate profiles"
          value={totalCandidates}
          icon={<UsersIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Visible profiles"
          value={publicCandidates}
          icon={<EyeIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Hidden profiles"
          value={privateCandidates}
          icon={<EyeOffIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Searching for internships"
          value={internshipCandidates}
          icon={<GraduationCapIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Searching for part-time jobs"
          value={partTimeCandidates}
          icon={<BriefcaseIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Searching for full-time jobs"
          value={fullTimeCandidates}
          icon={<BriefcaseIcon className="h-4 w-4" />}
        />
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {educationStats.map((education) => (
          <StatCard
            key={education._id}
            title={`Studying ${education.title}`}
            value={education.count}
            icon={<GraduationCapIcon className="h-4 w-4" />}
          />
        ))}
      </div>

      {/* Company Statistics */}
      <h2 className="mb-4 font-bold">Companies</h2>
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard
          title="Company profiles"
          value={totalCompanies}
          icon={<BuildingIcon className="h-4 w-4" />}
        />
      </div>
    </div>
  );
}
