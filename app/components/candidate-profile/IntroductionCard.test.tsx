import { describe, test, expect } from "vitest";
import { render, type RenderResult } from "vitest-browser-react";
import IntroductionCard from "./IntroductionCard";
import { createRoutesStub } from "react-router";

describe("IntroductionCard render test", () => {
  test("IntroductionCard renders props and edit button without errors", async () => {
    // Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <IntroductionCard
            seeking="Looking for a frontend role"
            description="Experienced in React and TypeScript"
            editable
          />
        ),
      },
    ]);

    // Act
    const rendered: RenderResult = await render(<Stub />);

    // Assert
    await expect
      .element(rendered.getByText("Introduction"))
      .toBeInTheDocument();
    await expect
      .element(rendered.getByText("What I'm looking for"))
      .toBeInTheDocument();
    await expect
      .element(rendered.getByText("Looking for a frontend role"))
      .toBeInTheDocument();
    await expect
      .element(rendered.getByText("Experienced in React and TypeScript"))
      .toBeInTheDocument();
    await expect
      .element(rendered.getByRole("link", { name: "Edit introduction" }))
      .toBeInTheDocument();
  });

  test("IntroductionCard renders without edit button when not editable", async () => {
    // Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <IntroductionCard
            seeking="Looking for a frontend role"
            description="Experienced in React and TypeScript"
            editable={false}
          />
        ),
      },
    ]);

    // Act
    const rendered: RenderResult = await render(<Stub />);

    // Assert
    await expect
      .element(rendered.getByRole("link", { name: "Edit introduction" }))
      .not.toBeInTheDocument();
  });

  test("IntroductionCard renders with empty description and seeking", async () => {
    // Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <IntroductionCard seeking="" description="" editable={false} />
        ),
      },
    ]);

    // Act
    const rendered: RenderResult = await render(<Stub />);

    // Assert
    await expect
      .element(rendered.getByText("Introduction"))
      .toBeInTheDocument();
  });

  test("IntroductionCard edit button navigates to edit page", async () => {
    // Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <IntroductionCard
            seeking="Looking for a frontend role"
            description="Experienced in React and TypeScript"
            editable
          />
        ),
      },
      {
        path: "/edit-introduction",
        Component: () => <div>Edit introduction</div>,
      },
    ]);

    const rendered: RenderResult = await render(<Stub />);

    // Act
    await rendered.getByRole("link", { name: "Edit introduction" }).click();

    // Assert
    await expect
      .element(rendered.getByText("Edit introduction"))
      .toBeInTheDocument();
  });
});
