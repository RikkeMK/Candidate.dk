import PerksAndBenefitsCard from "./PerksAndBenefitsCard";
import { removeArrayDuplicatesById } from "./removeArrayDuplicatesById";
import { Link as LinkIcon, Pencil, Plus } from "lucide-react";
import { SkillBadge } from "./SkillBadge";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import type { BenefitType } from "~/db/models/Benefit";
import { objectIdToString } from "~/lib/objectId";

interface AdditionalDetailsRecruiterProps {
  description?: string;
  internDescription?: string;
  jobPostsLink?: string;
  edit?: boolean;
  matchAgent?: { _id: string; title: string; skills?: any[] }[];
  benefits?: BenefitType[];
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
          <h3 className="text-primary text-2xl font-bold dark:text-slate-200">
            About
          </h3>
          {description ? (
            <p className="text-lg text-gray-600 dark:text-slate-300">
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
              <p>{companyName + " hasn't added any description yet."}</p>
            </div>
          )}
        </div>

        {/* LOOKING FOR SKILLS */}
        {matchAgent && matchAgent.length > 1 && (
          <div className="flex flex-col">
            <h3 className="text-md text-primary mb-2 font-semibold dark:text-slate-100">
              Looking for
            </h3>

            {/* TAGS */}
            <div className="flex w-fit flex-wrap items-center gap-1">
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
                  className="text-primary flex h-8 w-8 items-center justify-center transition-all duration-200 hover:opacity-60"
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
          <h3 className="text-primary mb-4 text-xl font-bold dark:text-slate-100">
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
          <h3 className="text-primary mb-2 text-xl font-bold dark:text-slate-100">
            Perks & Benefits
          </h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {benefits.map((benefit) => (
              <PerksAndBenefitsCard
                key={objectIdToString(benefit._id)}
                icon={benefit.icon}
                title={benefit.title || ""}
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
            <h3 className="text-primary mb-2 text-xl font-bold dark:text-slate-100">
              Apply with us
            </h3>
            <p>Follow the link below and check our most recent job postings.</p>
          </div>

          <Button
            asChild
            size="default"
            variant="default"
            className="w-[240px] rounded-full text-white"
          >
            <a href={jobPostsLink} target="_blank" rel="noreferrer">
              <span className="flex items-center gap-2 whitespace-nowrap">
                <LinkIcon size={16} />
                {jobPostsLink.match(/(?<=www\.)[^.]+(?=\.com)/)?.[0] ||
                  "Unknown"}
              </span>
            </a>
          </Button>
        </div>
      )}
    </section>
  );
};
