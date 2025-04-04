import type { CandidateData } from "~/components/CandidateCard";

export interface CandidateFilterOptions {
  selectedEducations: string[];
  selectedSkills: string[];
  selectedPrograms: string[];
  searchQuery: string;
}

/**
 * Filters candidates based on selected education, skills, and programs
 */
export function filterCandidates(
  candidates: CandidateData[],
  options: CandidateFilterOptions,
): CandidateData[] {
  // If no filters are applied, return all candidates
  if (
    !options.searchQuery &&
    options.selectedEducations.length === 0 &&
    options.selectedSkills.length === 0 &&
    options.selectedPrograms.length === 0
  ) {
    return candidates;
  }

  return candidates.filter((candidate) => {
    // Filter by education
    if (
      options.selectedEducations.length > 0 &&
      !options.selectedEducations.includes(candidate.category)
    ) {
      return false;
    }

    // Filter by skills
    if (options.selectedSkills.length > 0) {
      const hasMatchingSkill = candidate.skills.some((skill) =>
        options.selectedSkills.includes(skill),
      );
      if (!hasMatchingSkill) return false;
    }

    // Filter by programs/tools
    if (options.selectedPrograms.length > 0) {
      const hasMatchingProgram = candidate.toolsAndPrograms.some((program) =>
        options.selectedPrograms.includes(program),
      );
      if (!hasMatchingProgram) return false;
    }

    // Filter by search query
    if (options.searchQuery) {
      const query = options.searchQuery.toLowerCase();
      const nameMatch = candidate.name.toLowerCase().includes(query);
      const descriptionMatch = candidate.description
        .toLowerCase()
        .includes(query);
      const skillsMatch = candidate.skills.some((skill) =>
        skill.toLowerCase().includes(query),
      );
      const programsMatch = candidate.toolsAndPrograms.some((program) =>
        program.toLowerCase().includes(query),
      );

      if (!(nameMatch || descriptionMatch || skillsMatch || programsMatch)) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Server-side filtering for MongoDB
 */
export function buildCandidateQuery(options: CandidateFilterOptions) {
  const query: any = {};

  // Add education filter if provided
  if (options.selectedEducations.length > 0) {
    query.educationId = { $in: options.selectedEducations };
  }

  // Add skills filter if provided
  if (options.selectedSkills.length > 0) {
    query.skills = { $in: options.selectedSkills };
  }

  // Add programs filter if provided
  if (options.selectedPrograms.length > 0) {
    query.programs = { $in: options.selectedPrograms };
  }

  // Add search filter if provided
  if (options.searchQuery) {
    const searchRegex = { $regex: options.searchQuery, $options: "i" };
    query.$or = [
      { "userId.firstName": searchRegex },
      { "userId.lastName": searchRegex },
      { description: searchRegex },
    ];
  }

  return query;
}
