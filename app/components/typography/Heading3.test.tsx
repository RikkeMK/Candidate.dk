import { describe, test, expect } from "vitest";
import { render, type RenderResult } from "vitest-browser-react";
import Heading3 from "./Heading3";

describe("AdminHeading3.tsx rendering tests", () => {
  test("Renders without errors", async () => {
    // Arrange

    const rendered: RenderResult = await render(<Heading3>heading</Heading3>);

    // Act

    const component = rendered.getByRole("heading", { level: 3 });

    // Assert

    expect(component).toBeInTheDocument();

    expect(component).toHaveTextContent("heading");
  });
});
