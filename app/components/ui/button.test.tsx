import { describe, expect, test, vi, afterEach } from "vitest";
import { render, type RenderResult } from "vitest-browser-react";
import { createRoutesStub } from "react-router";
import { Button } from "./button";
import type { Locator } from "vitest/browser";

describe("Button component rendering tests", () => {
  //   afterEach(() => {
  //     // While the mocks are identical, it is considered good style to clear all mocks before each test, since the persistence of mocks can have side-effects
  //     vi.clearAllMocks();
  //   });
  test("renders without error", async () => {
    // Arrange
    // Create a memory router to provide React Router context
    const Stub = createRoutesStub(
      // CreateMemoryRouter bruges kun i test, laver en router i Memory
      [
        {
          path: "/", // Vi siger at vores component skal rendere på root path
          Component: () => <Button>Test Button</Button>, // Vi rendere vores component, som er en button
        },
      ],
    );
    // Act
    const rendered: RenderResult = await render(
      <Stub />, // Vi rendere vores stub, som er en router der rendere vores component
    );
    // Assert
    const component: HTMLElement = rendered.container; // Vi trækker componenten ud
    expect(component).toBeInTheDocument(); // We expect the rendered to actually render an HTML document
  });

  test("renders correct text", async () => {
    // Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <Button>Button label</Button>,
      },
    ]);
    // Act
    const rendered: RenderResult = await render(<Stub />);
    // Assert
    const component: HTMLElement = rendered.container;
    expect(component).toHaveTextContent("Button label");
  });

  test("renders correct class from variant", async () => {
    // Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <Button variant="secondary">Secondary button</Button>,
      },
    ]);
    // Act
    const rendered: RenderResult = await render(<Stub />);
    const button = rendered.getByRole("button").element();
    // Assert
    expect(button.classList).toContain("bg-secondary");
  });

  test("does not render incorrect class from variant", async () => {
    // Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <Button variant="default">Default button</Button>,
      },
    ]);
    // Act
    const rendered: RenderResult = await render(<Stub />);
    const button = rendered.getByRole("button").element();
    // Assert
    expect(button.classList).not.toContain("bg-secondary");
  });

  test("renders correct class from size", async () => {
    // Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <Button size="sm">Small button</Button>,
      },
    ]);
    // Act
    const rendered: RenderResult = await render(<Stub />);
    const button = rendered.getByRole("button").element();
    // Assert
    expect(button.classList).toContain("h-8");
  });
});

describe("Button component interaction tests", () => {
  test("detects click", async () => {
    // Arrange
    const handleClick = vi.fn();
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <Button onClick={handleClick}>Detects click</Button>,
      },
    ]);
    // Act
    const rendered: RenderResult = await render(<Stub />);
    const button = rendered.getByRole("button");
    await button.click();
    // Assert
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  test("changes on hover", async () => {
    // Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <Button variant="default">Hover button</Button>,
      },
    ]);
    // Act
    const rendered: RenderResult = await render(<Stub />);
    const button = rendered.getByRole("button");
    await button.hover();
    // Assert
    expect(button.element().classList).toContain("hover:bg-primary/90");
  });
});
