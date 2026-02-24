import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import BadgeContainer from "./BadgeContainer";

let clientWidth = 400;

beforeEach(() => {
  clientWidth = 400;

  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(
    function (this: HTMLElement) {
      const text = this.textContent ?? "";
      return text.length * 8;
    },
  );

  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(
    () => clientWidth,
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("BadgeContainer", () => {
  test("renders all items when space is available", async () => {
    const { getByText, container } = await render(
      <BadgeContainer items={["React", "TypeScript", "Node"]} />,
    );

    await expect.element(getByText("React")).toBeInTheDocument();
    await expect.element(getByText("TypeScript")).toBeInTheDocument();
    await expect.element(getByText("Node")).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/\+\d+/);
  });

  test("shows a counter when items overflow", async () => {
    clientWidth = 104;

    const { getByText, container } = await render(
      <BadgeContainer items={["React", "TypeScript", "Node"]} />,
    );

    await expect.element(getByText("React")).toBeInTheDocument();
    await expect.element(getByText("+2")).toBeInTheDocument();
    expect(container.textContent).not.toContain("TypeScript");
    expect(container.textContent).not.toContain("Node");
  });
});
