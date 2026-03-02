import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import Heading1 from "./Heading1";

describe("heading1", () => {
  test("renders a h1 with children", async () => {
    // Arrange & Act
    const rendered = await render(<Heading1>Hej med dig</Heading1>);

    // Assert
    const component = rendered.getByRole("heading", { level: 1 });
    expect(component).toHaveTextContent("Hej med dig");
  });
});
