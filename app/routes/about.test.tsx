import { describe, test, expect } from "vitest";
import { render } from "vitest-browser-react";
import About from "~/routes/about";

describe("About Route", () => {
  test("should render without crashing", async () => {
    const screen = await render(<About />);
    await expect.element(screen.getByRole("heading")).toBeVisible();
  });
  test("should display About Candidate.dk heading", async () => {
    const screen = await render(<About />);
    await expect.element(screen.getByText(/About Candidate.dk/i)).toBeVisible();
  });
});
