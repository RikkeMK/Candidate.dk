import { useState } from "react";
import { Checkbox } from "~/components/ui/checkbox";
import type { CandidateFilterOptions } from "~/utils/candidateFilters";

/*===============================================
=         This filter sidebar is hardcoded for now, but needs to be 
updated with skills and programs from the database.            =
===============================================*/

interface FilterSidebarProps {
  educations: { id: string; title: string }[];
  skills: { id: string; title: string }[];
  programs: { id: string; title: string }[];
  onFilterChange: (filters: CandidateFilterOptions) => void;
  activeFilters: CandidateFilterOptions;
}

export default function FilterSidebar({
  educations,
  skills,
  programs,
  onFilterChange,
  activeFilters,
}: FilterSidebarProps) {
  const [showAllEducations, setShowAllEducations] = useState(false);
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [showAllPrograms, setShowAllPrograms] = useState(false);

  const maxVisibleItems = 4;

  // Helper function to toggle filters
  const toggleEducation = (education: string) => {
    const newEducations = activeFilters.selectedEducations.includes(education)
      ? activeFilters.selectedEducations.filter((e) => e !== education)
      : [...activeFilters.selectedEducations, education];

    onFilterChange({
      ...activeFilters,
      selectedEducations: newEducations,
    });
  };

  const toggleSkill = (skill: string) => {
    const newSkills = activeFilters.selectedSkills.includes(skill)
      ? activeFilters.selectedSkills.filter((s) => s !== skill)
      : [...activeFilters.selectedSkills, skill];

    onFilterChange({
      ...activeFilters,
      selectedSkills: newSkills,
    });
  };

  const toggleProgram = (program: string) => {
    const newPrograms = activeFilters.selectedPrograms.includes(program)
      ? activeFilters.selectedPrograms.filter((p) => p !== program)
      : [...activeFilters.selectedPrograms, program];

    onFilterChange({
      ...activeFilters,
      selectedPrograms: newPrograms,
    });
  };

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
              <label key={education.id} className="flex items-center gap-2">
                <Checkbox
                  id={education.id}
                  checked={activeFilters.selectedEducations.includes(
                    education.title,
                  )}
                  onCheckedChange={() => toggleEducation(education.title)}
                />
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
                <label key={skill.id} className="flex items-center gap-2">
                  <Checkbox
                    id={skill.id}
                    checked={activeFilters.selectedSkills.includes(skill.title)}
                    onCheckedChange={() => toggleSkill(skill.title)}
                  />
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
              <label key={program.id} className="flex items-center gap-2">
                <Checkbox
                  id={program.id}
                  checked={activeFilters.selectedPrograms.includes(
                    program.title,
                  )}
                  onCheckedChange={() => toggleProgram(program.title)}
                />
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

      {/* Reset Filters Button */}
      {(activeFilters.selectedEducations.length > 0 ||
        activeFilters.selectedSkills.length > 0 ||
        activeFilters.selectedPrograms.length > 0) && (
        <button
          className="mt-2 w-full rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
          onClick={() =>
            onFilterChange({
              ...activeFilters,
              selectedEducations: [],
              selectedSkills: [],
              selectedPrograms: [],
            })
          }
        >
          Reset Filters
        </button>
      )}
    </div>
  );
}
