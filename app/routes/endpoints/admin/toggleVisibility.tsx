import Candidate from "~/db/models/Candidate";
import type { Route } from "../../admin/+types/candidates";

export async function action({ request, params }: Route.ActionArgs) {
  const candidateId = params.id;

  try {
    const { visible } = await request.json();

    // Update the visibility of the candidate
    const updatedCandidate = await Candidate.findByIdAndUpdate(
      candidateId,
      { visible },
      { new: true },
    );

    if (!updatedCandidate) {
      throw new Error("Candidate not found");
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error updating visibility:", error);

    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";

    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
