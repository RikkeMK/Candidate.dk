/**
 * Creates a MongoDB-compatible date filter object from a request
 *
 * @param request The Request object
 * @returns MongoDB date filter object
 */
export function createDateFilter(request: Request) {
  // Get date range parameters from URL
  const url = new URL(request.url);
  const fromParam = url.searchParams.get("from");
  const toParam = url.searchParams.get("to");

  // Convert to Date objects if present
  const fromDate = fromParam ? new Date(fromParam) : null;
  const toDate = toParam ? new Date(toParam) : null;

  if (fromDate) {
    fromDate.setHours(0, 0, 0, 0); // Start of day
  }
  if (toDate) {
    toDate.setHours(23, 59, 59, 999); // End of day
  }

  // Create MongoDB date filter object
  return {
    ...(fromDate && { $gte: fromDate }),
    ...(toDate && { $lte: toDate }),
  };
}
