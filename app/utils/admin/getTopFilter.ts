import SearchLog from "~/db/models/SearchLog";

export async function getTopFilter({
  matchFilter,
  unwindField,
  lookupCollection,
  localField,
  foreignTitleField = "title",
  limit = 10,
}: {
  matchFilter: any;
  unwindField: string;
  lookupCollection: string;
  localField: string;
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
        localField: "_id",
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
      },
    },
    { $sort: { count: -1, lastUsed: -1, name: 1 } },
    { $limit: limit },
  ]);
}
