import { describe, test, expect } from "vitest";
import { render } from "vitest-browser-react";
import IntroductionCard from "./IntroductionCard";

describe("IntroductionCard render test", () => {
  test("IntroductionCard renders without errors", async () => {
    // Arrange & Act
    const { getByText } = await render(
      <IntroductionCard
        seeking="Looking for a frontend role"
        description="Experienced in React and TypeScript"
      />,
    );

    // Arrange
    await expect.element(getByText("Introduction")).toBeInTheDocument();
  });

  test("IntroductionCard props render without errors", async () => {
    // Arrange & Act
    const { getByText } = await render(
      <IntroductionCard
        seeking="Looking for a frontend role"
        description="Experienced in React and TypeScript"
      />,
    );

    // Arrange
    await expect.element(getByText("frontend role")).toBeInTheDocument();
    await expect.element(getByText("Experienced")).toBeInTheDocument();
  });
});
