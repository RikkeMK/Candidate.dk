// ~/components/FilterSidebar.tsx
import { useState, useEffect } from "react";
import { Checkbox } from "~/components/ui/checkbox";
import { Form, useSubmit, useNavigate } from "react-router";
import { CompletenessSlider } from "~/components/ProfileCompleteness";
import BadgeFilter from "~/components/BadgeFilter";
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
  const navigate = useNavigate();

  const maxVisibleItems = 4;

  // Profile completeness slider state
  const selectedCompleteness = parseInt(
    currentFilters.get("minCompleteness") || "0",
  );
  const [completenessValue, setCompletenessValue] = useState([
    selectedCompleteness,
  ]);

  // Sync slider with URL params when they change externally
  useEffect(() => {
    const urlCompleteness = parseInt(
      currentFilters.get("minCompleteness") || "0",
    );
    if (urlCompleteness !== completenessValue[0]) {
      setCompletenessValue([urlCompleteness]);
    }
  }, [currentFilters, completenessValue]);

  const handleFormChange = (event: React.FormEvent<HTMLFormElement>) => {
    submit(event.currentTarget, { preventScrollReset: true, replace: true });
  };

  // Handle slider changes separately since it's not part of the form
  const handleCompletenessChange = (value: number[]) => {
    setCompletenessValue(value);
  };

  // Handle committed slider changes (when user stops dragging)
  const handleCompletenessCommit = (value: number[]) => {
    const newParams = new URLSearchParams(currentFilters);

    if (value[0] > 0) {
      newParams.set("minCompleteness", value[0].toString());
    } else {
      newParams.delete("minCompleteness");
    }

    navigate(`?${newParams.toString()}`, { replace: true });
  };

  return (
    <div className="w-full space-y-4">
      {/* 🎯 PROFILE COMPLETENESS SLIDER - For recruiters */}
      {role === "recruiter" && (
        <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-medium">Profile Completeness</h3>
          <CompletenessSlider
            value={completenessValue}
            onValueChange={handleCompletenessChange}
            onValueCommit={handleCompletenessCommit}
          />
        </div>
      )}

      {/* Rest of the filters in a form */}
      <Form
        method="get"
        className="w-full space-y-4"
        id="filter-form"
        onChange={handleFormChange}
      >
        {/* Hidden input to maintain completeness value in form */}
        {completenessValue[0] > 0 && (
          <input
            type="hidden"
            name="minCompleteness"
            value={completenessValue[0]}
          />
        )}

        {/* Hidden input to maintain video filter */}
        {currentFilters.has("hasVideo") && (
          <input type="hidden" name="hasVideo" value="true" />
        )}

        {/* Hidden input to maintain new users filter */}
        {currentFilters.has("newOnly") && (
          <input type="hidden" name="newOnly" value="true" />
        )}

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
      </Form>

      {/* 🏆 BADGE FILTER - For recruiters - MOVED TO BOTTOM */}
      {role === "recruiter" && <BadgeFilter currentFilters={currentFilters} />}
    </div>
  );
}
