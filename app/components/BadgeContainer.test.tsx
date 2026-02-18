import { afterEach, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import BadgeContainer from "./BadgeContainer";

const mockOffsetWidth = () =>
  vi
    .spyOn(HTMLElement.prototype, "offsetWidth", "get")
    .mockImplementation(function (this: HTMLElement) {
      const text = this.textContent ?? "";
      return text.length * 8;
    });

const mockClientWidth = (width: number) =>
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(width);

afterEach(() => {
  vi.restoreAllMocks();
});

describe("BadgeContainer", () => {
  test("renders all items when space is available", async () => {
    mockOffsetWidth();
    mockClientWidth(400);

    const { getByText, container } = await render(
      <BadgeContainer items={["React", "TypeScript", "Node"]} />,
    );

    await expect.element(getByText("React")).toBeInTheDocument();
    await expect.element(getByText("TypeScript")).toBeInTheDocument();
    await expect.element(getByText("Node")).toBeInTheDocument();
    expect(container.textContent).not.toContain("+1");
  });

  test("shows a counter when items overflow", async () => {
    mockOffsetWidth();
    mockClientWidth(104);

    const { getByText, container } = await render(
      <BadgeContainer items={["React", "TypeScript", "Node"]} />,
    );

    await expect.element(getByText("React")).toBeInTheDocument();
    await expect.element(getByText("+2")).toBeInTheDocument();
    expect(container.textContent).not.toContain("TypeScript");
    expect(container.textContent).not.toContain("Node");
  });
});
