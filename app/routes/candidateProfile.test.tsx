import { describe, test, expect } from "vitest";
import { createMemoryRouter, useLoaderData } from "react-router";
import { RouterProvider } from "react-router/dom";
import { render } from "vitest-browser-react";
import CandidateProfile from "~/components/candidate-profile/CandidateProfile";

//Kig på det senere med facitliste den her tester
// bare om du har logget ind med en overkompliceret wrapper

function RouteWrapper() {
  const loaderData = useLoaderData() as {
    candidate: Parameters<typeof CandidateProfile>[0]["candidate"];
    similarCandidates: Parameters<
      typeof CandidateProfile
    >[0]["similarCandidates"];
    currentUser: Parameters<typeof CandidateProfile>[0]["currentUser"];
  };
  return (
    <CandidateProfile
      candidate={loaderData.candidate}
      viewMode="public"
      similarCandidates={loaderData.similarCandidates}
      currentUser={loaderData.currentUser ?? undefined}
    />
  );
}

describe("Candidate Profile Route", () => {
  test("should display candidate data from params", async () => {
    const mockCandidate = {
      _id: "123",
      userId: {
        _id: "user-1",
        firstName: "John",
        lastName: "Doe",
      },
      skills: [],
      programs: [],
      personalCompetences: [],
      timeline: [],
      prompts: [],
      attachments: [],
      projects: [],
      visible: true,
      contactEmail: "john.doe@candidate-test.example.com",
    };

    const loaderData = {
      candidate: mockCandidate,
      similarCandidates: [],
      currentUser: null,
    };

    const router = createMemoryRouter(
      [
        {
          path: "/candidates/:id",
          element: <RouteWrapper />,
          loader: () => loaderData,
        },
      ],
      {
        initialEntries: ["/candidates/123"],
      },
    );

    const screen = await render(<RouterProvider router={router} />);

    const contactPrompt = screen
      .getByText(/Sign in to contact this candidate/i)
      .first();
    await expect.element(contactPrompt).toBeVisible();
  });
});
