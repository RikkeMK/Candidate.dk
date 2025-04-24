import { useState, useEffect } from "react";
import { useFetcher } from "react-router";
import { Link as LinkIcon, Pencil, Plus, Check, X } from "lucide-react";
import { Textarea } from "~/components/ui/textarea";
import { Button } from "~/components/ui/button";
import PerksAndBenefitsCard from "./PerksAndBenefitsCard";
import { removeArrayDuplicatesById } from "./removeArrayDuplicatesById";
import { SkillBadge } from "./SkillBadge";
import { Card, CardContent } from "~/components/ui/card";
import { Link } from "react-router";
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
  description = "",
  internDescription = "",
  jobPostsLink = "",
  edit = false,
  matchAgent = [],
  benefits = [],
  companyName = "",
  className = "",
}) => {
  // Local state for inline editing
  const descFetcher = useFetcher();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(description);

  // Get skills from matchAgent and remove duplicates
  // Todo: limit to one responsive line -> limit + show hover tooltip for hidden skills

  // Sync draft and exit edit mode when save returns
  useEffect(() => {
    if (
      descFetcher.state === "idle" &&
      typeof descFetcher.data?.updatedDescription === "string"
    ) {
      setDraft(descFetcher.data.updatedDescription);
      setIsEditing(false);
    }
  }, [descFetcher.state, descFetcher.data]);

  // Skills from matchAgent (temporary, will be replaced with actual from skills directly)
  const uniqueSkills = removeArrayDuplicatesById(
    [{ skills: dummySkills }], // Wrap dummySkills in an array of DataItem objects
  );

  return (
    <section className={`flex flex-col gap-16 ${className}`}>
      <div className="flex flex-col gap-8">
        {/* ABOUT */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center">
            <h3 className="text-primary text-2xl font-bold dark:text-slate-200">
              About
            </h3>
            {edit && !isEditing && (
              <Pencil
                size={20}
                className="ml-2 cursor-pointer text-gray-500 hover:text-gray-800"
                onClick={() => setIsEditing(true)}
              />
            )}
          </div>

          {isEditing ? (
            <descFetcher.Form method="post" replace className="space-y-2">
              <input type="hidden" name="intent" value="patch-description" />
              <Textarea
                name="description"
                rows={4}
                value={draft}
                onChange={(e) => setDraft(e.currentTarget.value)}
                className="w-full"
              />
              <div className="flex gap-2">
                <Button size="sm" type="submit">
                  <Check size={16} className="mr-1 inline" /> Save
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setDraft(description);
                    setIsEditing(false);
                  }}
                >
                  <X size={16} className="mr-1 inline" /> Cancel
                </Button>
              </div>
            </descFetcher.Form>
          ) : (
            <p className="+ + + + max-w-prose text-lg break-words whitespace-pre-line text-gray-600 dark:text-slate-300">
              {draft || `${companyName} hasn't added any description yet.`}
            </p>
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
          <h3 className="text-primary mb-2 text-xl font-bold dark:text-slate-100">
            Apply with us
          </h3>
          <Button
            asChild
            size="default"
            variant="default"
            className="w-[240px] rounded-full text-white"
          >
            <a href={jobPostsLink} target="_blank" rel="noreferrer">
              <span className="flex items-center gap-2 whitespace-nowrap">
                <LinkIcon size={16} />
                {jobPostsLink.replace(/^https?:\/\//i, "") || "Unknown"}
              </span>
            </a>
          </Button>
        </div>
      )}
    </section>
  );
};
