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
      // Fetch more candidates than we need to account for filtering
      { $limit: limit * 2 }, // Get 2x the requested limit to ensure we have enough after filtering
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
      // Filter out entries where user info is not available
      {
        $match: {
          "user.firstName": { $exists: true, $nin: [null, ""] },
          "user.lastName": { $exists: true, $nin: [null, ""] },
        },
      },
      // Re-limit to the original requested number after filtering
      { $limit: limit },
      // Format the output
      {
        $project: {
          id: { $toString: "$_id" },
          label: { $concat: ["$user.firstName", " ", "$user.lastName"] },
          value: "$viewCount", // Changed from viewedCount to viewCount to match the field name in the $group stage
        },
      },
    ]);

    return topViewedCandidates;
  } catch (error) {
    console.error("Error fetching top viewed candidates:", error);
    return [];
  }
}
