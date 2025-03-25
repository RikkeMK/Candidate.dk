import PerksAndBenefitsCard from "./PerksAndBenefitsCard";
import { removeArrayDuplicatesById } from "./removeArrayDuplicatesById";
import { Link as LinkIcon, Pencil, Plus } from "lucide-react";
import { SkillBadge } from "./SkillBadge";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";

interface AdditionalDetailsRecruiterProps {
  description?: string;
  internDescription?: string;
  jobPostsLink?: string;
  edit?: boolean;
  matchAgent?: { _id: string; title: string; skills?: any[] }[];
  benefits?: { _id: string; icon: string; title: string }[];
  companyName?: string;
  className?: string;
}

const dummySkills = [
  { _id: "1", title: "JavaScript" },
  { _id: "2", title: "React" },
  { _id: "3", title: "TypeScript" },
  { _id: "4", title: "Node.js" },
  { _id: "5", title: "CSS" },
];

export const AdditionalDetailsRecruiter: React.FC<
  AdditionalDetailsRecruiterProps
> = ({
  description,
  internDescription,
  jobPostsLink = "",
  edit = false,
  matchAgent,
  benefits,
  companyName,
  className,
}) => {
  // Get skills from matchAgent and remove duplicates
  // Todo: limit to one responsive line -> limit + show hover tooltip for hidden skills
  const uniqueSkills = removeArrayDuplicatesById(
    [{ skills: dummySkills }], // Wrap dummySkills in an array of DataItem objects
  );

  return (
    <section className={`flex flex-col gap-16 ${className}`}>
      <div className="flex flex-col gap-8">
        {/* ABOUT */}
        <div className="flex flex-col gap-2">
          <h3 className="text-2xl font-bold text-primary dark:text-slate-200">
            About
          </h3>
          {description ? (
            <p className="dark:text-slate-300 text-gray-600 text-lg">
              {description}
            </p>
          ) : edit ? (
            <div className="flex flex-wrap gap-1">
              <p>You haven't added any description yet.</p>
              <Link
                to="/recruiter-profile/edit/general-details"
                className="text-primary"
              >
                <div className="flex items-center gap-1">
                  <Pencil size={16} />
                  Edit description
                </div>
              </Link>
            </div>
          ) : (
            <div className="flex flex-wrap gap-1">
              <p>{companyName + " haven't added any description yet."}</p>
            </div>
          )}
        </div>

        {/* LOOKING FOR SKILLS */}
        {matchAgent && matchAgent.length > 1 && (
          <div className="flex flex-col">
            <h3 className="text-md font-semibold text-primary dark:text-slate-100 mb-2">
              Looking for
            </h3>

            {/* TAGS */}
            <div className="w-fit flex gap-1 flex-wrap items-center">
              {uniqueSkills.map((skill) => (
                <SkillBadge
                  key={skill._id}
                  title={skill.title}
                  colorTheme={{ color: "default" }}
                  active={false}
                />
              ))}

              {edit && (
                <Link
                  to="/recruiter-profile/edit/match-agent"
                  className="text-primary hover:opacity-60 transition-all duration-200 h-8 w-8 flex items-center justify-center"
                >
                  <Plus size={20} className="fill-slate-700" />
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {/* IDEAL CANDIDATE */}
      {internDescription && (
        <div className="flex flex-col">
          <h3 className="text-xl font-bold text-primary dark:text-slate-100 mb-4">
            Our ideal candidate
          </h3>
          <Card>
            <CardContent className="p-6">
              <p className="text-lg dark:text-slate-300">
                {internDescription
                  ? internDescription
                  : "No description added."}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* PERKS AND BENEFITS */}
      {benefits && benefits.length > 0 && (
        <div className="flex flex-col">
          <h3 className="text-xl font-bold text-primary dark:text-slate-100 mb-2">
            Perks & Benefits
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {benefits.map((benefit, index) => (
              <PerksAndBenefitsCard
                key={benefit._id || index}
                icon={benefit.icon}
                title={benefit.title}
              />
            ))}
          </div>
        </div>
      )}

      {!benefits && edit && (
        <div className="flex flex-wrap gap-1">
          <p>You haven't added any company benefits and perks yet.</p>
          <Link
            to="/recruiter-profile/edit/general-details"
            className="text-primary"
          >
            <div className="flex items-center gap-1">
              <Pencil size={16} />
              Edit
            </div>
          </Link>
        </div>
      )}

      {/* APPLY WITH US */}
      {jobPostsLink && (
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-1">
            <h3 className="text-xl font-bold text-primary dark:text-slate-100 mb-2">
              Apply with us
            </h3>
            <p>Follow the link below and check our most recent job postings.</p>
          </div>

          <Card className="shadow-md">
            <CardContent className="p-0">
              <a
                href={jobPostsLink}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center p-24 rounded-xl bg-gray-200 dark:bg-slate-900 dark:text-slate-100 text-center font-semibold transition-all duration-200 hover:bg-secondary-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 hover:opacity-70"
              >
                <LinkIcon size={40} className="fill-slate-700" />
              </a>
            </CardContent>
          </Card>
        </div>
      )}
    </section>
  );
};
