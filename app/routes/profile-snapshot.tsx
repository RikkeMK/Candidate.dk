import Candidate from "~/db/models/Candidate";
import ContactLog from "~/db/models/ContactLog";
import { type ObjectId } from "mongoose";
import { requireUser } from "~/services/auth.server";
import type { Route } from "./+types/profile-snapshot";

export async function action({ request }: Route.ActionArgs) {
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

/**
 * Creates a contact log with a profile snapshot when a recruiter contacts a candidate
 * @param candidateId - The ID of the candidate being contacted
 * @param recruiterId - The ID of the recruiter making contact
 * @returns The created contact log document
 */
export async function createContactLog(
  candidateId: string | ObjectId,
  recruiterId: string | ObjectId,
) {
  try {
    // Fetch the full candidate profile with all necessary related data
    const candidate = await Candidate.findById(candidateId)
      .populate("userId")
      .populate("educationId")
      .populate("skills")
      .populate("programs")
      .lean();

    if (!candidate) {
      throw new Error(`Candidate with ID ${candidateId} not found`);
    }

    
    // Calculate profile completion percentage
    const completionPercentage = calculateProfileCompletion(candidate);

    // Create the contact log with profile snapshot
    const contactLog = new ContactLog({
      candidateId,
      recruiterId,
      profileSnapshot: {
        completionPercentage,
        education: candidate.educationId,
        skills: candidate.skills || [],
        programs: candidate.programs || [],
        hasImage: Boolean(candidate.userId?.avatar),
        descriptionLength: candidate.description?.length || 0,
        attachmentCount: candidate.attachments?.length || 0,
      },
    });

    await contactLog.save();
    return contactLog;
  } catch (error) {
    throw error;
  }
}

// Completion logic is potentially to be replaced with a calculation the gamification
// is working on

/**
 * Calculate profile completion percentage based on filled candidate fields
 * @param candidate - The candidate document with populated fields
 * @returns Percentage of profile completion (0-100)
 */
function calculateProfileCompletion(candidate: any): number {
  // Existing implementation
  const fields = [
    "userId",
    "educationId",
    "skills",
    "programs", 
    "description",
    "city", 
    "postalCode", 
    "video", 
    "prompts", 
    "timeline", 
    "attachments", 
    "portfolioLink", 
    "contactEmail", 
    "seeking",
  ];

  // Count filled fields (arrays must have items, objects must exist)
  const filledFields = fields.filter((field) => {
    const value = candidate[field];
    if (!value) return false;

    if (Array.isArray(value)) {
      return value.length > 0;
    }

    return true;
  });

  // Bonus points for having profile image
  const hasProfileImage = candidate.userId?.avatar ? 1 : 0;

  // Calculate percentage
  return Math.min(
    100,
    Math.round(
      ((filledFields.length + hasProfileImage) / (fields.length + 1)) * 100,
    ),
  );
}
