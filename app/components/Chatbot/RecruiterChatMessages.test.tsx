import type { ReactNode } from "react";
import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import RecruiterChatMessages from "./RecruiterChatMessages";

vi.mock("react-router", () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("~/components/BookmarkToggle", () => ({
  default: () => <button>Bookmark</button>,
}));

describe("RecruiterChatMessages", () => {
  test("renders messages, error, and submitting state", async () => {
    const { getByText } = await render(
      <RecruiterChatMessages
        messages={[
          { type: "user", text: "Hello" },
          { type: "assistant", text: "Here is **bold**" },
        ]}
        bookmarkedCandidateIds={[]}
        errorMessage="Something went wrong"
        isSubmitting={true}
      />,
    );

    await expect.element(getByText("Hello")).toBeInTheDocument();
    await expect.element(getByText("Here is bold")).toBeInTheDocument();
    await expect
      .element(getByText("Something went wrong"))
      .toBeInTheDocument();
    await expect.element(getByText("Thinking...")).toBeInTheDocument();
  });

  test("renders candidate list when provided", async () => {
    const { getByText } = await render(
      <RecruiterChatMessages
        messages={[
          {
            type: "assistant",
            text: "Here is a candidate",
            candidates: [
              {
                _id: "507f1f77bcf86cd799439011",
                firstName: "Jane",
                lastName: "Doe",
                education: "Multimedia Design",
                score: 0.92,
              },
            ],
          },
        ]}
        bookmarkedCandidateIds={[]}
        errorMessage={null}
        isSubmitting={false}
      />,
    );

    await expect.element(getByText("Jane Doe")).toBeInTheDocument();
    await expect.element(getByText("Multimedia Design")).toBeInTheDocument();
  });
});
