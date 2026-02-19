import type { Route } from "./+types/view-snapshot";
import type { UserType } from "~/db/models/User";
/**
 * Creates a view log with a profile snapshot when a recruiter views a candidate profile
 * @param candidateId - The ID of the candidate being viewed
 * @param recruiterId - The ID of the recruiter viewing the profile
 * @returns The created view log document
 */
export async function createViewLog(candidateId: string, recruiterId: string) {
  try {
    const [{ default: Candidate }, { default: ViewLog }] = await Promise.all([
      import("~/db/models/Candidate"),
      import("~/db/models/ViewLog"),
    ]);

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

    // Create the view log with profile snapshot
    const viewLog = new ViewLog({
      candidateId,
      recruiterId,
      profileSnapshot: {
        education: candidate.educationId,
        skills: candidate.skills || [],
        programs: candidate.programs || [],
        fullTime: {
          searching: candidate.fullTime?.searching || false,
        },
        partTime: {
          searching: candidate.partTime?.searching || false,
        },
        internship: {
          searching: candidate.internship?.searching || false,
        },
        hasImage: Boolean(candidate.userId?.avatar),
        descriptionLength: candidate.description?.length || 0,
      },
    });

    await viewLog.save();
    return viewLog;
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

  try {
    const viewLog = await createViewLog(candidateId, recruiterId);
    return { success: true, viewLogId: viewLog._id };
  } catch (error) {
    return { error: "Failed to create view log" };
  }
}
