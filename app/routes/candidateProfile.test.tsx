import { describe, test, expect } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { render } from "vitest-browser-react";
import CandidateProfile from "./candidate/candidate";

describe("Candidate Profile Route", () => {
  test("should display candidate data from params", async () => {
    const mockCandidate = {
      _id: "123",
      userId: {
        firstName: "John",
        lastName: "Doe",
      },
      skills: [],
      email: "john@doe.com",
    };

    // 2. Create router med mocked loader
    const router = createMemoryRouter(
      [
        {
          path: "/candidates/:id",

          element: (
            <CandidateProfile
              candidate={mockCandidate}
              skills={mockCandidate.skills}
              email={mockCandidate.email}
              viewMode="public"
            />
          ),
          loader: () => ({ candidate: mockCandidate }), // Mock loader!
        },
      ],
      {
        initialEntries: [
          /* TODO: Hvilken URL skal vi starte på? */
        ],
      },
    );

    // 3. Render router
    const screen = render(<RouterProvider router={router} />);

    // 4. Verify candidate data displays
    /*  TODO: Hvad skal være synligt på siden? (navn, skills, etc.) */

    // await expect.element(screen.getBy???).toBeVisible()
  });
});
