import { Briefcase, Building, Clock, MapPin } from "lucide-react";
import type { ObjectId } from "mongoose";
import type { SkillType } from "~/db/models/Skill";
import { objectIdToString } from "~/lib/objectId";
import { transformImage } from "~/utils/transformImage";
import { Badge } from "../ui/badge";
import { Link } from "react-router";

type CompanyType = {
  _id: ObjectId;
  companyName: string;
  address?: { city?: string; postalCode?: string; street?: string };
  employmentTypes?: string[];
  companyImage?: string;
  internshipAvailable?: boolean;
  internshipSeason?: string | null;
  workLocation?: string;
  skills?: SkillType[];
  description?: string;
};

export default function CompanyCard({ company }: { company: CompanyType }) {
  const separatedEmploymentTypes =
    company.employmentTypes?.join(", ") || company.employmentTypes || "";
  return (
    <Link to={`/recruiter/${objectIdToString(company._id)}`}>
      <div
        key={objectIdToString(company._id)}
        className="bg-gray flex flex-row rounded-lg border shadow-sm"
      >
        <div className="max-w-16 min-w-16 overflow-hidden p-2 md:max-w-22 md:min-w-22">
          {company.companyImage ? (
            <img
              src={
                transformImage({ imageUrl: company.companyImage }) ||
                company.companyImage
              }
              alt=""
              className="rounded-md"
            />
          ) : (
            <Briefcase className="h-14 w-14 opacity-25 md:h-20 md:w-20" />
          )}
        </div>
        <div className="flex w-full flex-col md:flex-row">
          <div className="flex grow flex-col p-2">
            <h2 className="text-lg font-bold">{company.companyName}</h2>
            <p className="mb-4 text-sm text-nowrap opacity-75">
              {company.internshipAvailable
                ? `Internship ${company.internshipSeason ? `(${company.internshipSeason} Season)` : "Available"}`
                : "No positions specified"}
            </p>
            <p className="text-wrap wrap-break-word">
              {company.description || "No description available."}
            </p>{" "}
            {company.skills && company.skills.length > 0 && (
              <div className="mt-2">
                <p className="pt-4 text-base font-semibold">
                  Looking for candidates with these skills:
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {company.skills.map((skill, index) => (
                    <Badge variant="outline" key={index}>
                      {skill.title}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="my-2 flex w-fit flex-col gap-x-4 gap-y-2 p-2">
            <div className="flex flex-row md:flex-row-reverse">
              <MapPin className="h-4 opacity-50" />
              <p className="text-sm capitalize sm:text-nowrap">
                {company.address?.city} {company.address?.postalCode}
              </p>
            </div>

            {company.employmentTypes && company.employmentTypes.length > 0 ? (
              <div className="flex flex-row md:flex-row-reverse">
                <Clock className="h-4 opacity-50" />
                <p className="text-sm sm:text-nowrap">
                  {separatedEmploymentTypes}
                </p>
              </div>
            ) : (
              ""
            )}

            {company.workLocation && company.workLocation.length > 0 ? (
              <div className="flex flex-row md:flex-row-reverse">
                <Building className="h-4 opacity-50" />
                <p className="text-sm capitalize sm:text-nowrap">
                  {company.workLocation}
                </p>
              </div>
            ) : (
              ""
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
