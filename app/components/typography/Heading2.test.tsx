import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import Heading2 from "./Heading2";

describe("Heading 2", () => {
  test("Render Text inside component", async () => {
    // Arrange & Act
    const { getByRole } = await render(<Heading2>Heading</Heading2>);

    // Assert
    const component = getByRole("heading", { level: 2 });
    await expect.element(component).toBeInTheDocument();
    await expect.element(component).toHaveTextContent("Heading");
  });
});
