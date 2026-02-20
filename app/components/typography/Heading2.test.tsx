import { describe, expect, test } from "vitest";
import { render, type RenderResult } from "vitest-browser-react";
import Heading2 from "./Heading2";

describe("Heading 2", () => {
  test("renders text inside component", async () => {
    // Arrange & Act
    const rendered: RenderResult = await render(<Heading2>Heading</Heading2>);

    // Assert
    const component = rendered.getByRole("heading", { level: 2 });
    await expect.element(component).toBeInTheDocument();
    await expect.element(component).toHaveTextContent("Heading");
  });
});
