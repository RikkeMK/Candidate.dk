import { useState } from "react";
import { Checkbox } from "~/components/ui/checkbox";
import type { EducationType } from "~/db/models/Education";
import type { ProgramType } from "~/db/models/Program";
import type { SkillType } from "~/db/models/Skill";
import { objectIdToString } from "~/lib/objectId";

export default function FilterSidebar({
  educations,
  skills,
  programs,
}: {
  educations: EducationType[];
  skills: SkillType[];
  programs: ProgramType[];
}) {
  const [showAllEducations, setShowAllEducations] = useState(false);
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [showAllPrograms, setShowAllPrograms] = useState(false);

  const maxVisibleItems = 4;

  return (
    <div className="w-full space-y-4">
      {/* Education Section */}
      <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-medium">Educations</h3>
        <div className="space-y-3">
          {educations && educations.length > 0 ? (
            (showAllEducations
              ? educations
              : educations.slice(0, maxVisibleItems)
            ).map((education) => (
              <label
                key={objectIdToString(education._id)}
                className="flex items-center gap-2"
              >
                <Checkbox id={objectIdToString(education._id)} />
                <span className="text-sm">{education.title}</span>
              </label>
            ))
          ) : (
            <p className="text-sm text-gray-500">No educations available.</p>
          )}
        </div>
        {educations.length > maxVisibleItems && (
          <button
            className="mt-3 text-sm text-gray-700 hover:underline"
            onClick={() => setShowAllEducations(!showAllEducations)}
          >
            {showAllEducations ? "Show less" : "Show more"}
          </button>
        )}
      </div>

      {/* Skills Section */}
      <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-medium">Skills</h3>
        <div className="space-y-3">
          {skills && skills.length > 0 ? (
            (showAllSkills ? skills : skills.slice(0, maxVisibleItems)).map(
              (skill) => (
                <label
                  key={objectIdToString(skill._id)}
                  className="flex items-center gap-2"
                >
                  <Checkbox id={objectIdToString(skill._id)} />
                  <span className="text-sm">{skill.title}</span>
                </label>
              ),
            )
          ) : (
            <p className="text-sm text-gray-500">No skills available.</p>
          )}
        </div>
        {skills.length > maxVisibleItems && (
          <button
            className="mt-3 text-sm text-gray-700 hover:underline"
            onClick={() => setShowAllSkills(!showAllSkills)}
          >
            {showAllSkills ? "Show less" : "Show more"}
          </button>
        )}
      </div>

      {/* Programs Section */}
      <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-medium">Programs</h3>
        <div className="space-y-3">
          {programs && programs.length > 0 ? (
            (showAllPrograms
              ? programs
              : programs.slice(0, maxVisibleItems)
            ).map((program) => (
              <label
                key={objectIdToString(program._id)}
                className="flex items-center gap-2"
              >
                <Checkbox id={objectIdToString(program._id)} />
                <span className="text-sm">{program.title}</span>
              </label>
            ))
          ) : (
            <p className="text-sm text-gray-500">No programs available.</p>
          )}
        </div>
        {programs.length > maxVisibleItems && (
          <button
            className="mt-3 text-sm text-gray-700 hover:underline"
            onClick={() => setShowAllPrograms(!showAllPrograms)}
          >
            {showAllPrograms ? "Show less" : "Show more"}
          </button>
        )}
      </div>
    </div>
  );
}
