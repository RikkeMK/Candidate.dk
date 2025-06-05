/**
 * Fetches the top viewed candidates from the database
 * @param filterByDate - Date filter for the view logs
 * @param limit - Maximum number of candidates to return (default: 5)
 * @returns Array of candidates with their view counts
 */
import ViewLog from "~/db/models/ViewLog";

export async function getTopViewedCandidates(
  filterByDate: Record<string, any> = {},
  limit: number = 5,
) {
  let topViewedCandidates = [];

  try {
    // Single aggregation pipeline to get view counts and candidate names
    topViewedCandidates = await ViewLog.aggregate([
      // Match views within date filter
      { $match: filterByDate },
      // Group by candidate ID and count views
      {
        $group: {
          _id: "$candidateId",
          viewCount: { $sum: 1 },
        },
      },
      // Sort by view count descending
      { $sort: { viewCount: -1 } },
      // Limit to top number of candidates
      { $limit: limit },
      // Lookup candidates
      {
        $lookup: {
          from: "candidates",
          localField: "_id",
          foreignField: "_id",
          as: "candidate",
        },
      },
      // Unwind the candidate array (converts array to object)
      { $unwind: { path: "$candidate", preserveNullAndEmptyArrays: true } },
      // Lookup users
      {
        $lookup: {
          from: "users",
          localField: "candidate.userId",
          foreignField: "_id",
          as: "user",
        },
      },
      // Unwind the user array
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      // Format the output
      {
        $project: {
          id: { $toString: "$_id" },
          label: {
            $cond: {
              if: { $and: ["$user.firstName", "$user.lastName"] },
              then: { $concat: ["$user.firstName", " ", "$user.lastName"] },
              else: {
                $concat: [
                  "Candidate ",
                  { $substrCP: [{ $toString: "$_id" }, -4, 4] },
                ],
              },
            },
          },
          value: "$viewCount",
        },
      },
    ]);

    return topViewedCandidates;
  } catch (error) {
    console.error("Error fetching top viewed candidates:", error);
    return [];
  }
}
