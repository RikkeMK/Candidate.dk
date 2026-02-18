import { describe, expect, test, vi } from "vitest";
import { render, type RenderResult } from "vitest-browser-react";
import { createRoutesStub } from "react-router";
import { AdminDatePicker } from "./DatePicker";
import { use } from "react";

describe("AdminDatePicker rendering tests", () => {
  test("AdminDatePicker renders without error", async () => {
    // Render the DatePicker and check that it's in the DOM.
    // Arrange
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <AdminDatePicker />,
      },
    ]);

    // Act
    const rendered = await render(<Stub />);

    // Assert
    const component = rendered.container;
    expect(component).toBeTruthy();
  });

  test("AdminDatePicker renders with mock data", async () => {
    //Arrange
    vi.mock("react-router", async () => {
      const actual = await vi.importActual("react-router");
      const mockSearchParams = new URLSearchParams({
        from: "2026-01-01",
        to: "2026-02-02",
      });
      return {
        ...actual,
        useSearchParams: vi.fn(() => [mockSearchParams, vi.fn()]),
      };
    });

    const Stub = createRoutesStub([
      {
        path: "/admin?from=2026-01-01&to=2026-02-02",
        Component: () => <AdminDatePicker />,
      },
    ]);
    //Act
    const rendered = await render(<Stub />);

    //Assert
    const component = rendered.getByText("Jan 1, 2026");
    await expect.element(component).toBeInTheDocument();
  });
});
