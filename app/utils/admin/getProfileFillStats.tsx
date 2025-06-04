import ContactLog from "~/db/models/ContactLog";

/**
 * Gets profile section statistics for contacted candidates
 *
 * @param dateFilter Optional date filter to apply
 * @returns Array of profile sections with their completion percentages
 */
export async function getProfileFillStats(
  dateFilter: Record<string, any> = {},
) {
  let profileFillStats: { section: string; percentage: number }[] = [];

  try {
    // Define filters based on date range
    const sectionFilters =
      Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {};

    // Get total count of contact logs for percentage calculation
    const totalContacts = await ContactLog.countDocuments(sectionFilters);

    if (totalContacts > 0) {
      // Execute all countDocument queries in parallel to improve performance
      const [
        hasImageCount,
        hasAttachmentsCount,
        hasVideoCount,
        hasPortfolioLinkCount,
        hasProjectsCount,
        hasTimelineCount,
        hasPromptsCount,
      ] = await Promise.all([
        ContactLog.countDocuments({
          ...sectionFilters,
          "profileSnapshot.hasImage": true,
        }),
        ContactLog.countDocuments({
          ...sectionFilters,
          "profileSnapshot.attachmentCount": { $gt: 0 },
        }),
        ContactLog.countDocuments({
          ...sectionFilters,
          "profileSnapshot.hasVideo": true,
        }),
        ContactLog.countDocuments({
          ...sectionFilters,
          "profileSnapshot.hasPortfolioLink": true,
        }),
        ContactLog.countDocuments({
          ...sectionFilters,
          "profileSnapshot.hasProjects": true,
        }),
        ContactLog.countDocuments({
          ...sectionFilters,
          "profileSnapshot.hasTimeline": true,
        }),
        ContactLog.countDocuments({
          ...sectionFilters,
          "profileSnapshot.hasPrompts": true,
        }),
      ]);

      // Create data array for the chart
      profileFillStats = [
        {
          section: "Image",
          percentage: Math.round((hasImageCount / totalContacts) * 100),
        },
        {
          section: "Attachments",
          percentage: Math.round((hasAttachmentsCount / totalContacts) * 100),
        },
        {
          section: "Video",
          percentage: Math.round((hasVideoCount / totalContacts) * 100),
        },
        {
          section: "Portfolio",
          percentage: Math.round((hasPortfolioLinkCount / totalContacts) * 100),
        },
        {
          section: "Projects",
          percentage: Math.round((hasProjectsCount / totalContacts) * 100),
        },
        {
          section: "Timeline",
          percentage: Math.round((hasTimelineCount / totalContacts) * 100),
        },
        {
          section: "Prompts",
          percentage: Math.round((hasPromptsCount / totalContacts) * 100),
        },
      ];
    }
  } catch (error) {
    console.error("Error fetching profile section stats:", error);
  }

  return profileFillStats;
}
