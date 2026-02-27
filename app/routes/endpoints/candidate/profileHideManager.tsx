import ProfileHideReasonLog from "~/db/models/ProfileHideReasonLog";
import Candidate from "~/db/models/Candidate";
import { getUserData } from "~/services/auth.server";
import type { Route } from "./+types/profileHideManager";

export async function action({ request, params }: Route.ActionArgs) {
  const { id } = params;

  if (!id) {
    return Response.json(
      { errorMessage: "Candidate ID is required" },
      { status: 400 },
    );
  }

  try {
    const user = await getUserData(request);
    if (!user) {
      return Response.json(
        { errorMessage: "Authentication required" },
        { status: 401 },
      );
    }

    const candidate = await Candidate.findById(id).lean();
    if (!candidate) {
      return Response.json(
        { errorMessage: "Candidate not found" },
        { status: 404 },
      );
    }

    const isOwner = candidate.userId.toString() === user._id.toString();
    const isAdmin = user.role === "admin";

    if (!isOwner && !isAdmin) {
      return Response.json(
        { errorMessage: "You are not authorized to modify this profile" },
        { status: 403 },
      );
    }

    const formData = await request.formData();
    const visible = formData.get("visible") === "true";
    const reason = formData.get("reason") as string | null;
    const skipModal = formData.get("skipModal") === "true";

    // Always update visibility first
    await Candidate.findByIdAndUpdate(id, { visible });

    // If hiding profile and no reason provided and not skipping modal, check if we should ask
    if (!visible && !reason && !skipModal) {
      const recentLog = await ProfileHideReasonLog.findOne({ candidateId: id })
        .sort({ createdAt: -1 })
        .lean();

      // Check if we should show modal
      const shouldShowModal = shouldAskForReason(recentLog);

      if (shouldShowModal) {
        return Response.json({
          success: true,
          visible: false,
          showModal: true,
        });
      }
    }

    // If we have a reason, log it
    if (reason) {
      await ProfileHideReasonLog.create({
        candidateId: id,
        reason,
      });
    }

    return Response.json({
      success: true,
      visible,
      showModal: false,
      reasonLogged: !!reason,
    });
  } catch (error) {
    console.error("Error handling profile visibility:", error);
    return Response.json(
      { errorMessage: "Failed to process request" },
      { status: 500 },
    );
  }
}

function shouldAskForReason(recentLog: any): boolean {
  // If user has a permanent reason, never show again
  if (
    recentLog?.reason === "found internship/job through candidate" ||
    recentLog?.reason === "found internship/job elsewhere"
  ) {
    return false;
  }

  // If there's a recent log less than a week old, don't show the modal
  if (recentLog) {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    if (new Date(recentLog.createdAt) > oneWeekAgo) {
      return false;
    }
  }

  return true;
}
