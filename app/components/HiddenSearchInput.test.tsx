import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import HiddenInputs from "./HiddenSearchInput";

describe("HiddenInputs", () => {
  test("renders hidden inputs for non-excluded filters", async () => {
    const currentFilters = new URLSearchParams(
      "q=design&employmentType=interns&anonymous=1",
    );
    const screen = await render(
      <HiddenInputs
        currentFilters={currentFilters}
        exclude={["q", "anonymous"]}
      />,
    );

    const hiddenInputs = Array.from(
      screen.container.querySelectorAll('input[type="hidden"]'),
    );

    expect(hiddenInputs).toHaveLength(1);
    expect(hiddenInputs[0]?.getAttribute("name")).toBe("employmentType");
    expect(hiddenInputs[0]?.getAttribute("value")).toBe("interns");
  });

  test("renders multiple hidden inputs for repeated params", async () => {
    const currentFilters = new URLSearchParams("tag=frontend&tag=react&tag=ui");
    const screen = await render(
      <HiddenInputs currentFilters={currentFilters} exclude={[]} />,
    );

    const hiddenInputs = Array.from(
      screen.container.querySelectorAll('input[type="hidden"]'),
    );

    expect(hiddenInputs).toHaveLength(3);
    expect(hiddenInputs.map((input) => input.getAttribute("value"))).toEqual([
      "frontend",
      "react",
      "ui",
    ]);
    expect(hiddenInputs.map((input) => input.getAttribute("name"))).toEqual([
      "tag",
      "tag",
      "tag",
    ]);
  });

  test("renders nothing when currentFilters is empty", async () => {
    const currentFilters = new URLSearchParams();
    const screen = await render(
      <HiddenInputs currentFilters={currentFilters} exclude={[]} />,
    );

    const hiddenInputs = Array.from(
      screen.container.querySelectorAll('input[type="hidden"]'),
    );

    expect(hiddenInputs).toHaveLength(0);
  });

  test("renders nothing when all filters are excluded", async () => {
    const currentFilters = new URLSearchParams(
      "q=design&tag=frontend&anonymous=1",
    );
    const screen = await render(
      <HiddenInputs
        currentFilters={currentFilters}
        exclude={["q", "tag", "anonymous"]}
      />,
    );

    const hiddenInputs = Array.from(
      screen.container.querySelectorAll('input[type="hidden"]'),
    );

    expect(hiddenInputs).toHaveLength(0);
  });
});
