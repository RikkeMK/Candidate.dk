/**
 * Fetches the top contacted candidates from the database
 * @param filterByDate - Date filter for the contact logs
 * @param limit - Maximum number of candidates to return (default: 5)
 * @returns Array of candidates with their contact counts
 */
import ContactLog from "~/db/models/ContactLog";

export async function getTopContactedCandidates(
  filterByDate: Record<string, any> = {},
  limit: number = 5,
) {
  let topContactedCandidates = [];

  try {
    // Single aggregation pipeline to get contact counts and candidate names
    topContactedCandidates = await ContactLog.aggregate([
      // Match contacts within date filter
      { $match: filterByDate },
      // Group by candidate ID and count contacts
      {
        $group: {
          _id: "$candidateId",
          contactCount: { $sum: 1 },
        },
      },
      // Sort by contact count descending
      { $sort: { contactCount: -1 } },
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
                  { $substr: [{ $toString: "$_id" }, 0, 6] },
                ],
              },
            },
          },
          value: "$contactCount",
        },
      },
    ]);

    return topContactedCandidates;
  } catch (error) {
    console.error("Error fetching top contacted candidates:", error);
    return [];
  }
}
