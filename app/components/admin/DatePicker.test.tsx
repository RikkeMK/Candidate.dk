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
  test("when clicked, displays date picker", async () => {
    // Arrange
    const Stub = createRoutesStub(
      // CreateMemoryRouter bruges kun i test, laver en router i Memory
      [
        {
          path: "/", // Vi siger at vores component skal rendere på root path
          Component: () => <AdminDatePicker />,
        },
      ],
    );
    const rendered: RenderResult = await render(<Stub />);
    const dateInput: Locator = rendered.getByRole("button"); // vi vil havde knappen

    // Act
    await dateInput.click(); // Vi klikker på knappen

    // Assert
    const datePicker: Locator = rendered.getByRole("dialog"); // Vi forventer at der kommer en dialog op, som er vores date picker
    await expect.element(datePicker).toBeInTheDocument(); // We expect the date picker to be in the document
  });

  test("when date is updated, setSearchParams is called", async () => {
    // THIS TEST DOES NOT WORK
    // Arrange
    const mockSetSearchParams = vi.fn();

    // Use vi.doMock instead of vi.mock - it's NOT hoisted and runs in order
    vi.doMock("react-router", async () => {
      const actual = await vi.importActual("react-router");
      return {
        ...actual,
        useSearchParams: vi.fn(() => [
          new URLSearchParams({
            from: "2026-03-15",
            to: "2026-03-20",
          }),
          mockSetSearchParams,
        ]),
      };
    });

    // Dynamically import after mock is set up
    const { createRoutesStub } = await import("react-router");
    const { AdminDatePicker } = await import("./DatePicker");

    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <AdminDatePicker />,
      },
    ]);
    const rendered: RenderResult = await render(<Stub />);
    const dateInput: Locator = rendered.getByRole("button");
    await dateInput.click();
    const datePicker: Locator = rendered.getByRole("dialog");
    await expect.element(datePicker).toBeInTheDocument();
    const newDate: Locator = rendered.getByRole("button", { name: "31" }); // Vi vælger at starte den 5 i stedet for
    await newDate.click(); // Vi klikker på den nye dato <- THIS LINE DOES NOT WORK
    const done: Locator = rendered.getByRole("button", { name: "Done" }); //Vi kan i søgning på getbytroel også specificere andre parametre
    await done.click(); // Vi klikker på "Done" knappen
    // Assert
    expect(mockSetSearchParams).toHaveBeenCalled(); // We expect that the setSearchParams function was called
  });
});

describe("AdminDatePicker component visual tests", () => {
  // These visual regression test are not meant to be super robust but rather to catch any
  test("the component matches snapshot", async () => {
    // Arrange
    const Stub = createRoutesStub([
      {
        path: "/", // Vi siger at vores component skal rendere på root path
        Component: () => <AdminDatePicker />,
      },
    ]);
    const rendered: RenderResult = await render(<Stub />);

    // Assert
    expect(rendered.container).toMatchSnapshot("AdminDatePicker"); // We expect the rendered component to match a snapshot
  });
});
