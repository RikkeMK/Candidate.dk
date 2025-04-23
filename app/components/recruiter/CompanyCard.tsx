import type { ObjectId } from "mongoose";
import type { SkillType } from "~/db/models/Skill";
import { objectIdToString } from "~/lib/objectId";

type CompanyType = {
  _id: ObjectId;
  companyName: string;
  address?: { city?: string; postalCode?: string; street?: string };
  employmentTypes?: string[];
  internshipAvailable?: boolean;
  internshipSeason?: string | null;
  workLocation?: string;
  skills?: SkillType[];
  description?: string;
};

export default function CompanyCard({ company }: { company: CompanyType }) {
  console.log(company);
  return (
    <div
      key={objectIdToString(company._id)}
      className="hover:bg-accent rounded-lg border p-4"
    >
      <h2 className="text-lg font-bold">{company.companyName}</h2>
      <p className="text-sm font-semibold">
        {company.address?.city} {company.address?.postalCode}
      </p>
      <p className="text-sm">
        {company.employmentTypes} - {company.workLocation}
      </p>
      <p className="text-sm">
        {company.internshipAvailable
          ? `Internship ${company.internshipSeason ? `(${company.internshipSeason} Season)` : "Available"}`
          : ""}
      </p>
      <p>{company.description || "No description available."}</p>{" "}
      {company.skills && company.skills.length > 0 && (
        <div className="mt-2">
          <p className="text-sm font-semibold">Skills:</p>
          <div className="flex flex-wrap gap-2">
            {company.skills.map((skill, index) => (
              <span
                key={index}
                className="rounded bg-gray-200 px-2 py-1 text-xs"
              >
                {skill.title}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
