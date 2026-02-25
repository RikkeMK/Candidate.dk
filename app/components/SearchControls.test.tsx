import React from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import SearchControls from "./SearchControls";

let submitMock: ReturnType<typeof vi.fn>;
let navigationMock: { state: string; location: null | { search?: string } };

vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();
  return {
    ...actual,
    Form: React.forwardRef<HTMLFormElement, React.ComponentProps<"form">>(
      (props, ref) => <form ref={ref} {...props} />,
    ),
    useSubmit: () => submitMock,
    useNavigation: () => navigationMock,
  };
});

vi.mock("~/components/ui/input", () => ({
  Input: ({ name, ...props }: React.ComponentProps<"input">) => (
    <input aria-label={name} name={name} {...props} />
  ),
}));

vi.mock("~/components/ui/switch", () => ({
  Switch: ({ name, ...props }: React.ComponentProps<"input">) => (
    <input type="checkbox" aria-label={name} name={name} {...props} />
  ),
}));

vi.mock("~/components/ui/radio-group-forside", () => ({
  RadioGroup: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  RadioGroupItem: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

vi.mock("~/components/HiddenSearchInput", () => ({
  default: () => null,
}));

describe("SearchControls", () => {
  beforeEach(() => {
    submitMock = vi.fn();
    navigationMock = {
      state: "idle",
      location: null,
    };
  });

  test("renders filters and initializes search value", async () => {
    const currentFilters = new URLSearchParams("q=design&anonymous=1");
    const screen = await render(
      <SearchControls currentFilters={currentFilters} role="recruiter" />,
    );

    await expect.element(screen.getByText("Internship")).toBeInTheDocument();
    await expect.element(screen.getByText("Part-time")).toBeInTheDocument();
    await expect.element(screen.getByText("Full-time")).toBeInTheDocument();
    await expect.element(screen.getByText("Anonymous")).toBeInTheDocument();
    await expect.element(screen.getByText("Bookmarked")).toBeInTheDocument();

    const searchInput = screen.getByRole("textbox", { name: "q" });
    await expect.element(searchInput).toHaveValue("design");
  });

  test("debounces search input submissions", async () => {
    vi.useFakeTimers();

    const currentFilters = new URLSearchParams();
    const screen = await render(
      <SearchControls currentFilters={currentFilters} />,
    );

    const searchInput = screen.getByRole("textbox", { name: "q" });
    await searchInput.fill("developer");

    expect(submitMock).not.toHaveBeenCalled();

    vi.advanceTimersByTime(500);

    expect(submitMock).toHaveBeenCalledTimes(1);
    expect(submitMock.mock.calls[0]?.[0]).toBeInstanceOf(HTMLFormElement);
    expect(submitMock.mock.calls[0]?.[1]).toEqual({
      preventScrollReset: true,
      replace: false,
    });

    vi.useRealTimers();
  });

  test("submits immediately for non-search field changes", async () => {
    const currentFilters = new URLSearchParams();
    const screen = await render(
      <SearchControls currentFilters={currentFilters} showAnonymous />,
    );

    const anonymousSwitch = screen.getByRole("checkbox", {
      name: "anonymous",
    });
    await anonymousSwitch.click();

    expect(submitMock).toHaveBeenCalledTimes(1);
    expect(submitMock.mock.calls[0]?.[0]).toBeInstanceOf(HTMLFormElement);
    expect(submitMock.mock.calls[0]?.[1]).toEqual({
      preventScrollReset: true,
      replace: true,
    });
  });
});
