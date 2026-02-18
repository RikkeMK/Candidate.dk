import { render } from "vitest-browser-react";
import { describe, test, expect, vi } from "vitest";
import { ToggleButton } from "./ToggleButton";

/*===============================================
=         Testing ToggleButton           =
===============================================*/

describe("ToggleButton", () => {
  test("renderer korrekt", async () => {
    // Arrange

    const rendered = render(
      <ToggleButton enabled={false} onChange={() => {}} />,
    );

    // Act

    const toggle = (await rendered).getByRole("switch");

    // Assert
    expect(toggle).toBeInTheDocument();
  });

  test("kalder onChange med true når der klikkes", async () => {
    // Arrange
    const onChange = vi.fn();
    const rendered = render(
      <ToggleButton enabled={false} onChange={onChange} />,
    );

    // Act
    const toggle = (await rendered).getByRole("switch");
    await toggle.click();

    // Assert
    expect(onChange).toHaveBeenCalledWith(true);
  });

  test("kalder onChange med false når den slås fra", async () => {
    // Arrange
    const onChange = vi.fn();
    const rendered = render(
      <ToggleButton enabled={true} onChange={onChange} />,
    );

    // Act
    const toggle = (await rendered).getByRole("switch");
    await toggle.click();

    // Assert
    expect(onChange).toHaveBeenCalledWith(false);
  });
});
