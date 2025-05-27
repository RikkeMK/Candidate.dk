import ProfileHideReasonLog from "~/db/models/ProfileHideReasonLog";
import type { Route } from "../../+types/home";

// Check if we should show the modal
export async function loader({ request, params }: Route.LoaderArgs) {
  const { id } = params;

  if (!id) {
    return Response.json(
      { errorMessage: "Candidate ID is required" },
      { status: 400 },
    );
  }

  try {
    // Find the most recent log entry for this candidate
    const recentLog = await ProfileHideReasonLog.findOne({ candidateId: id })
      .sort({ createdAt: -1 })
      .lean();

    // If user has a permanent reason, never show again
    if (
      recentLog?.reason === "found internship/job through candidate" ||
      recentLog?.reason === "found internship/job elsewhere"
    ) {
      return Response.json({
        shouldShow: false,
        permanentlyHidden: true,
      });
    }

    // If there's a recent log less than a week old, don't show the modal
    if (recentLog) {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      if (new Date(recentLog.createdAt) > oneWeekAgo) {
        return Response.json({
          shouldShow: false,
          permanentlyHidden: false,
        });
      }
    }

    // Otherwise, show the modal
    return Response.json({
      shouldShow: true,
      permanentlyHidden: false,
    });
  } catch (error) {
    console.error("Error checking hide modal status:", error);
    // Default to showing the modal if there's an error
    return Response.json({
      shouldShow: true,
      permanentlyHidden: false,
    });
  }
}

// Log the reason and toggle visibility
export async function action({ request, params }: Route.ActionArgs) {
  const { id } = params;

  if (!id) {
    return Response.json(
      { errorMessage: "Candidate ID is required" },
      { status: 400 },
    );
  }

  try {
    const formData = await request.formData();
    const reason = formData.get("reason") as string | null;
    const visible = formData.get("visible") === "true";

    // If we have a reason, log it
    if (reason) {
      await ProfileHideReasonLog.create({
        candidateId: id,
        reason,
      });
    }

    // Return the visibility state that was processed
    return Response.json({
      success: true,
      visible: visible,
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
