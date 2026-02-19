import type { Route } from "./+types/profile-snapshot";
import {
  calculateProfileCompleteness,
  type CandidateForCompletion,
} from "~/utils/calculateProfileCompleteness";
import type { UserType } from "~/db/models/User";

/**
 * Creates a contact log with a profile snapshot when a recruiter contacts a candidate
 * @param candidateId - The ID of the candidate being contacted
 * @param recruiterId - The ID of the recruiter making contact
 * @returns The created contact log document
 */
export async function createContactLog(
  candidateId: string,
  recruiterId: string,
) {
  try {
    const [{ default: Candidate }, { default: ContactLog }] = await Promise.all(
      [import("~/db/models/Candidate"), import("~/db/models/ContactLog")],
    );

    // Fetch the full candidate profile with all necessary related data
    const candidate = await Candidate.findById(candidateId)
      .populate<{ userId: Pick<UserType, '_id' | 'avatar'> }>("userId")
      .populate("educationId")
      .populate("skills")
      .populate("programs")
      .lean();

    if (!candidate) {
      throw new Error(`Candidate with ID ${candidateId} not found`);
    }

    // Use the shared utility function to calculate profile completion
    const completionData = calculateProfileCompleteness(
      candidate as CandidateForCompletion,
    );
    // Create the contact log with profile snapshot
    const contactLog = new ContactLog({
      candidateId,
      recruiterId,
      profileSnapshot: {
        completionPercentage: completionData.completionPercentage,
        education: candidate.educationId,
        skills: candidate.skills || [],
        programs: candidate.programs || [],
        hasImage: Boolean(candidate.userId?.avatar),
        descriptionLength: candidate.description?.length || 0,
        attachmentCount: candidate.attachments?.length || 0,
        hasVideo: Boolean(candidate.video),
        hasPortfolioLink: Boolean(candidate.portfolioLink),
        hasProjects: Boolean(
          candidate.projects && candidate.projects.length > 0,
        ),
        hasTimeline: Boolean(
          candidate.timeline && candidate.timeline.length > 0,
        ),
        hasPrompts: Boolean(candidate.prompts && candidate.prompts.length > 0),
      },
    });

    await contactLog.save();
    return contactLog;
  } catch (error) {
    throw error;
  }
}

export async function action({ request }: Route.ActionArgs) {
  const { requireUser } = await import("~/services/auth.server");
  const currentUser = await requireUser(request);

  const formData = await request.formData();
  const candidateId = formData.get("candidateId") as string;
  const recruiterId = currentUser._id.toString();

  if (!candidateId) {
    return { error: "Missing candidateId" };
  }

  const contactLog = await createContactLog(candidateId, recruiterId);
  return { success: true, contactLogId: contactLog._id };
}
