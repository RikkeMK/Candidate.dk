import SearchLog from "~/db/models/SearchLog";
import type { FilterQuery } from "mongoose";

export async function getTopFilter({
  matchFilter,
  unwindField,
  lookupCollection,
  localField = "_id",
  foreignTitleField = "title",
  limit = 10,
}: {
  matchFilter: FilterQuery<typeof SearchLog>;;
  unwindField: string;
  lookupCollection: string;
  localField?: string;
  foreignTitleField?: string;
  limit?: number;
}) {
  return await SearchLog.aggregate([
    { $match: matchFilter },
    { $unwind: `$${unwindField}` },
    {
      $group: {
        _id: `$${unwindField}`,
        count: { $sum: 1 },
        lastUsed: { $max: "$createdAt" },
      },
    },
    {
      $lookup: {
        from: lookupCollection,
        localField: localField,
        foreignField: "_id",
        as: "item",
      },
    },
    { $unwind: "$item" },
    {
      $project: {
        _id: 0,
        name: `$item.${foreignTitleField}`,
        count: 1,
        lastUsed: 1,
      },
    },
    { $sort: { count: -1, lastUsed: -1, name: 1 } },
    { $limit: limit },
  ]);
}
