import type { CandidateData } from "~/components/CandidateCard";

export interface CandidateFilterOptions {
  selectedEducations: string[];
  selectedSkills: string[];
  selectedPrograms: string[];
  searchQuery: string;
}

// The client-side filterCandidates function has been removed.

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
