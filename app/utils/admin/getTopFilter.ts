import SearchLog from "~/db/models/SearchLog";

export async function getTopFilter({
  matchFilter,
  prevFilter,
  unwindField,
  lookupCollection,
  localField,
  foreignTitleField = "title",
  limit = 10,
}: {
  matchFilter: any;
  prevFilter: any;
  unwindField: string;
  lookupCollection: string;
  localField: string;
  foreignTitleField?: string;
  limit?: number;
}) {
  const current = await SearchLog.aggregate([
    { $match: matchFilter },
    { $unwind: `$${unwindField}` },
    {
      $group: {
        _id: `$${unwindField}`,
        count: { $sum: 1 },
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
  ]);

  const previous = await SearchLog.aggregate([
    { $match: prevFilter },
    { $unwind: `$${unwindField}` },
    {
      $group: {
        _id: `$${unwindField}`,
        count: { $sum: 1 },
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
  ]);

  const prevMap = new Map(previous.map((item) => [item.name, item.count]));

  return current
    .map((item) => ({
      ...item,
      previousCount: prevMap.get(item.name) ?? 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
