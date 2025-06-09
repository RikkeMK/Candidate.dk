/**
 * Checks if a user is recently joined (within the last 7 days)
 * @param createdAt User's creation date
 * @returns boolean indicating if the user joined within the last 7 days
 */
export function isUserRecentlyJoined(createdAt?: Date | string): boolean {
  if (!createdAt) return false;

  const userCreationDate = new Date(createdAt);
  const currentDate = new Date();
  const oneWeekInMs = 7 * 24 * 60 * 60 * 1000;

  return currentDate.getTime() - userCreationDate.getTime() <= oneWeekInMs;
}
