import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { createRoutesStub } from "react-router";
import Heading1 from "./Heading1";

describe("heading1", () => {
  test("renders a h3 with children - pretty sure it has been changed to h1, but it hasn't been merged yet, so we keep it as h3 for now", async () => {
    // Arrange & Act
    const rendered = await render(<Heading1>Hej med dig</Heading1>);

    // Assert
    const component = rendered.getByRole("heading", { level: 3 });
    expect(component).toHaveTextContent("Hej med dig");
  });
});
