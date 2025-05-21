import ProfileHideReasonLog from "~/db/models/ProfileHideReasonLog";
import type { Route } from "../../+types/home"; //update to logHideReason when visible

export async function action({ request, params }: Route.ActionArgs) {
  // Get the candidate ID from the URL params
  const { id } = params;
  console.log("Candidate ID:", id);

  if (!id) {
    return Response.json(
      { errorMessage: "Candidate ID is required" },
      { status: 400 },
    );
  }

  try {
    // Parse form data
    const formData = await request.formData();
    const reason = formData.get("reason");

    if (!reason) {
      return Response.json(
        { errorMessage: "Reason is required" },
        { status: 400 },
      );
    }

    // Create log entry
    await ProfileHideReasonLog.create({
      candidateId: id,
      reason,
    });

    // Return success
    return Response.json({
      success: true,
    });
  } catch (error) {
    console.error("Error logging hide reason:", error);
    return Response.json(
      { errorMessage: "Failed to log profile hide reason" },
      { status: 500 },
    );
  }
}
