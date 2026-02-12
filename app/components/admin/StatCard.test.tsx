import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { StatCard } from "./StatCard";

describe("StatCard", () => {
  test("renders a positive difference", async () => {
    const { getByText } = await render(
      <StatCard title="Positive Difference" value={10} difference={5} />,
    );
    await expect.element(getByText("Positive Difference")).toBeInTheDocument();
    await expect.element(getByText("10")).toBeInTheDocument();
    await expect.element(getByText("+5")).toBeInTheDocument();
  });

  test("renders a negative difference", async () => {
    const { getByText } = await render(
      <StatCard title="Negative Difference" value={10} difference={-5} />,
    );
    await expect.element(getByText("Negative Difference")).toBeInTheDocument();
    await expect.element(getByText("10")).toBeInTheDocument();
    await expect.element(getByText("-5")).toBeInTheDocument();
  });
});
