import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { CompletenessFilter } from "./CompletenessFilter";

vi.mock("~/components/ui/slider", () => ({
  Slider: ({
    value,
    onValueChange,
    onValueCommit,
  }: {
    value: number[];
    onValueChange: (value: number[]) => void;
    onValueCommit?: (value: number[]) => void;
  }) => (
    <div>
      <span data-testid="slider-value">{value[0]}</span>
      <button type="button" onClick={() => onValueChange([30])}>
        Change
      </button>
      <button type="button" onClick={() => onValueCommit?.([40])}>
        Commit
      </button>
    </div>
  ),
}));

describe("CompletenessFilter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  test("renders current value and helper text", async () => {
    const onValueChange = vi.fn();
    const screen = await render(
      <CompletenessFilter value={[40]} onValueChange={onValueChange} />,
    );

    await expect
      .element(screen.getByText("Minimum completeness"))
      .toBeInTheDocument();
    const labelSpan = Array.from(
      screen.container.querySelectorAll("span"),
    ).find((span) => span.textContent === "Minimum completeness");
    const header = labelSpan?.closest("div");
    expect(header).not.toBeNull();
    expect(header?.textContent).toContain("40%");
    await expect
      .element(
        screen.getByText(
          "Showing candidates with at least 40% profile completion",
        ),
      )
      .toBeInTheDocument();
  });

  test("calls onValueChange for preset buttons", async () => {
    const onValueChange = vi.fn();
    const screen = await render(
      <CompletenessFilter value={[0]} onValueChange={onValueChange} />,
    );

    await screen.getByRole("button", { name: "60%" }).click();

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith([60]);
  });

  test("prefers onValueCommit for preset buttons", async () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const screen = await render(
      <CompletenessFilter
        value={[20]}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );

    await screen.getByRole("button", { name: "80%" }).click();

    expect(onValueCommit).toHaveBeenCalledTimes(1);
    expect(onValueCommit).toHaveBeenCalledWith([80]);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  test("uses onValueCommit for slider commit", async () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const screen = await render(
      <CompletenessFilter
        value={[10]}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );

    await screen.getByRole("button", { name: "Commit" }).click();

    expect(onValueCommit).toHaveBeenCalledTimes(1);
    expect(onValueCommit).toHaveBeenCalledWith([40]);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
