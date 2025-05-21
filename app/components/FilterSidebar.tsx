import { useState } from "react";
import { Checkbox } from "~/components/ui/checkbox";
import { Form, useSubmit } from "react-router";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import { objectIdToString } from "~/lib/objectId";

interface FilterSidebarProps {
  educations: EducationType[];
  skills: SkillType[];
  programs: ProgramType[];
  currentFilters: URLSearchParams;
  role?: string;
}

export default function FilterSidebar({
  educations,
  skills,
  programs,
  currentFilters,
  role,
}: FilterSidebarProps) {
  const [showAllEducations, setShowAllEducations] = useState(false);
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [showAllPrograms, setShowAllPrograms] = useState(false);
  const submit = useSubmit();

  const maxVisibleItems = 4;

  const handleFormChange = (event: React.FormEvent<HTMLFormElement>) => {
    submit(event.currentTarget, { preventScrollReset: true, replace: true });
  };

  // Get the completeness value from URL params
  const selectedCompleteness = currentFilters.get("minCompleteness") || "";

  // Define completeness levels
  const completenessLevels = [
    { value: "25", label: "At least 25% complete" },
    { value: "50", label: "At least 50% complete" },
    { value: "75", label: "At least 75% complete" },
    { value: "100", label: "100% complete profiles" },
  ];

  return (
    <Form
      method="get"
      className="w-full space-y-4"
      id="filter-form"
      onChange={handleFormChange}
    >
      {/* Education Section */}
      <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-medium">Educations</h3>
        <div className="space-y-3">
          {(showAllEducations
            ? educations
            : educations.slice(0, maxVisibleItems)
          )?.map((education) => {
            const idString = objectIdToString(education._id);
            return (
              <label key={idString} className="flex items-center gap-2">
                <Checkbox
                  id={`education-${idString}`}
                  name="education"
                  value={idString}
                  defaultChecked={currentFilters
                    .getAll("education")
                    .includes(idString)}
                />
                <span className="text-sm">{education.title ?? "N/A"}</span>
              </label>
            );
          })}
        </div>
        {educations && educations.length > maxVisibleItems && (
          <button
            type="button"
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
          {(showAllSkills ? skills : skills.slice(0, maxVisibleItems))?.map(
            (skill) => {
              const idString = objectIdToString(skill._id);
              return (
                <label key={idString} className="flex items-center gap-2">
                  <Checkbox
                    id={`skill-${idString}`}
                    name="skill"
                    value={idString}
                    defaultChecked={currentFilters
                      .getAll("skill")
                      .includes(idString)}
                  />
                  <span className="text-sm">{skill.title ?? "N/A"}</span>
                </label>
              );
            },
          )}
        </div>
        {skills && skills.length > maxVisibleItems && (
          <button
            type="button"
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
          {(showAllPrograms
            ? programs
            : programs.slice(0, maxVisibleItems)
          )?.map((program) => {
            const idString = objectIdToString(program._id);
            return (
              <label key={idString} className="flex items-center gap-2">
                <Checkbox
                  id={`program-${idString}`}
                  name="program"
                  value={idString}
                  defaultChecked={currentFilters
                    .getAll("program")
                    .includes(idString)}
                />
                <span className="text-sm">{program.title ?? "N/A"}</span>
              </label>
            );
          })}
        </div>
        {programs && programs.length > maxVisibleItems && (
          <button
            type="button"
            className="mt-3 text-sm text-gray-700 hover:underline"
            onClick={() => setShowAllPrograms(!showAllPrograms)}
          >
            {showAllPrograms ? "Show less" : "Show more"}
          </button>
        )}
      </div>

      {/* Profile Completeness Section */}
      {role === "recruiter" && (
        <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-medium">Profile Completeness</h3>
          <div className="space-y-3">
            {completenessLevels.map((level) => (
              <label key={level.value} className="flex items-center gap-2">
                <Checkbox
                  id={`completeness-${level.value}`}
                  name="minCompleteness"
                  value={level.value}
                  defaultChecked={selectedCompleteness === level.value}
                />
                <span className="text-sm">{level.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </Form>
  );
}
