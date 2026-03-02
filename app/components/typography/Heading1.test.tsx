import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import Heading1 from "./Heading1";

describe("heading1", () => {
  test("Render Text inside component", async () => {
    // Arrange & Act
    const { getByRole } = await render(<Heading1>Heading</Heading1>);

    // Assert
    const component = getByRole("heading", { level: 1 });
    await expect.element(component).toBeInTheDocument();
    await expect.element(component).toHaveTextContent("Heading");
  });
});
