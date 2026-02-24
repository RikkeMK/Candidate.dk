import type { ReactNode } from "react";
import React from "react";
import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import Chat from "./Chat";

vi.mock("/logos/small-logo.svg", () => ({
  default: "/logos/small-logo.svg",
}));

vi.mock("react-router", () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useFetcher: () => ({
    Form: React.forwardRef<
      HTMLFormElement,
      React.FormHTMLAttributes<HTMLFormElement>
    >(({ children, ...props }, ref) => (
      <form ref={ref} {...props}>
        {children}
      </form>
    )),
    state: "idle",
    data: undefined,
  }),
}));

describe("Chat", () => {
  test("opens chat shell when toggle is clicked", async () => {
    const { container, getByLabelText, getByText } = await render(
      <Chat mode="candidate" />,
    );

    await getByLabelText("Open chat").click();

    await expect.element(getByText("Candidate Coach")).toBeInTheDocument();
    await expect
      .element(
        getByText("Ask about your profile, skills, or career direction."),
      )
      .toBeInTheDocument();
    const input = container.querySelector(
      'input[placeholder="Type your message..."]',
    );
    await expect.element(input).toBeInTheDocument();
  });
});
