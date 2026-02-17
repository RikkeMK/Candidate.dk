import { describe, expect, test, vi, afterEach } from "vitest";
import { render, type RenderResult } from "vitest-browser-react";
import { createRoutesStub } from "react-router";
import { AdminDatePicker } from "./DatePicker";
import type { Locator } from "vitest/browser";

describe("AdminDatePicker utility functions test", () => {
  // Omitted
});

describe("AdminDatePicker component rendering tests", () => {
  afterEach(() => {
    // While the mocks are identical, it is considered good style to clear all mocks before each test, since the persistence of mocks can have side-effects
    vi.clearAllMocks();
  });
  test("renders without error", async () => {
    // Arrange
    // Create a memory router to provide React Router context
    const Stub = createRoutesStub(
      // CreateMemoryRouter bruges kun i test, laver en router i Memory
      [
        {
          path: "/", // Vi siger at vores component skal rendere på root path
          Component: () => <AdminDatePicker />,
        },
      ],
    );
    // Act
    const rendered: RenderResult = await render(
      <Stub />, // Vi rendere vores stub, som er en router der rendere vores component
    );
    // Assert
    const component: HTMLElement = rendered.container; // Vi trækker componenten ud
    expect(component).toBeTruthy(); // We expect the rendered to actually render an HTML document
  });

  test("renders with correct date from mocked useSearchParams", async () => {
    // Arrange
    vi.mock("react-router", async () => {
      const actual = await vi.importActual("react-router");
      const mockSearchParams = new URLSearchParams({
        from: "2026-03-15",
        to: "2026-03-20",
      });
      return {
        ...actual,
        useSearchParams: vi.fn(() => [mockSearchParams, vi.fn]),
      };
    });

    // Act
    const rendered: RenderResult = await render(<AdminDatePicker />);

    // Assert
    const date: Locator = rendered.getByText("Mar 15, 2026"); // Vi trækker dataet ud, som vi har mocket i useSearchParams
    console.log("Date: ", date.element); // Vi logger elementet for at se hvad det er.
    await expect.element(date).toBeInTheDocument(); // We expect the rendered to actually render an HTML document
  });
});

describe("AdminDatePicker component interaction tests", () => {
  // Interaction tests would involve simulating user interactions with the date picker, such as clicking on a date, changing the month, etc.
  // We could use tools like React Testing Library to simulate these interactions and assert that the component behaves as expected.
});

describe("AdminDatePicker component visual tests", () => {
  // Visual tests are often done with tools like Storybook or Chromatic, but we can also do some basic visual tests here.
  // For example, we could test that the date picker renders the correct number of days in a month, or that it highlights the current day.
});
