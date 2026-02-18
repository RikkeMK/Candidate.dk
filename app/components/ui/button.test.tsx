import { describe, expect, test, vi } from "vitest";
import { render, type RenderResult } from "vitest-browser-react";
import { Button } from "./button";

describe("Button component rendering tests", () => {
  test("renders without error", async () => {
    // Arrange

    // Act
    const rendered: RenderResult = await render(<Button>Test Button</Button>);
    // Assert
    const button = rendered.getByRole("button").element();
    expect(button).toBeInTheDocument();
  });

  test("renders correct text", async () => {
    // Arrange

    // Act
    const rendered: RenderResult = await render(<Button>Button label</Button>);
    // Assert
    const component = rendered.getByRole("button").element();
    expect(component).toHaveTextContent("Button label");
  });

  test("renders correct class from secondary variant", async () => {
    // Arrange

    // Act
    const rendered: RenderResult = await render(
      <Button variant="secondary">Secondary button</Button>,
    );
    const button = rendered.getByRole("button").element();
    // Assert
    expect(button.classList).toContain("bg-secondary");
  });

  test("renders correct class from destructive variant", async () => {
    // Arrange
    // Act
    const rendered: RenderResult = await render(
      <Button variant="destructive">Destructive button</Button>,
    );
    const button = rendered.getByRole("button").element();
    // Assert
    expect(button.classList).toContain("bg-destructive");
  });

  test("renders correct class from outline variant", async () => {
    // Arrange
    // Act
    const rendered: RenderResult = await render(
      <Button variant="outline">Outline button</Button>,
    );
    const button = rendered.getByRole("button").element();
    // Assert
    expect(button.classList).toContain("border");
    expect(button.classList).toContain("bg-background");
  });

  test("renders correct class from link variant", async () => {
    // Arrange
    // Act
    const rendered: RenderResult = await render(
      <Button variant="link">Link button</Button>,
    );
    const button = rendered.getByRole("button").element();
    // Assert
    expect(button.classList).toContain("underline-offset-4");
  });

  test("does not render incorrect class from variant", async () => {
    // Arrange

    // Act
    const rendered: RenderResult = await render(
      <Button variant="default">Default button</Button>,
    );
    const button = rendered.getByRole("button").element();
    // Assert
    expect(button.classList).not.toContain("bg-secondary");
  });

  test("renders correct class from sm size", async () => {
    // Arrange

    // Act
    const rendered: RenderResult = await render(
      <Button size="sm">Small button</Button>,
    );
    const button = rendered.getByRole("button").element();
    // Assert
    expect(button.classList).toContain("h-8");
  });

  test("renders correct class from xs size", async () => {
    // Arrange
    // Act
    const rendered: RenderResult = await render(
      <Button size="xs">Extra small button</Button>,
    );
    const button = rendered.getByRole("button").element();
    // Assert
    expect(button.classList).toContain("h-7");
  });

  test("renders correct class from lg size", async () => {
    // Arrange
    // Act
    const rendered: RenderResult = await render(
      <Button size="lg">Large button</Button>,
    );
    const button = rendered.getByRole("button").element();
    // Assert
    expect(button.classList).toContain("h-10");
  });
});

describe("Button component interaction tests", () => {
  test("renders as child element when asChild is true", async () => {
    // Arrange
    const CustomLink = (props: React.ComponentProps<"a">) => (
      <a data-testid="custom-link" {...props} />
    );
    // Act
    const rendered: RenderResult = await render(
      <Button asChild>
        <CustomLink href="/test">Link text</CustomLink>
      </Button>,
    );
    // Assert
    const link = rendered.getByTestId("custom-link").element();
    expect(link).toBeInTheDocument();
    expect(link.tagName.toLowerCase()).toBe("a");
    expect(link).toHaveTextContent("Link text");
  });

  test("renders as disabled when disabled prop is true", async () => {
    // Arrange
    const handleClick = vi.fn();
    // Act
    const rendered: RenderResult = await render(
      <Button disabled onClick={handleClick}>
        Disabled button
      </Button>,
    );
    const button = rendered.getByRole("button");
    // Assert
    expect(button.element()).toBeDisabled();
  });

  test("applies custom className prop", async () => {
    // Arrange
    const customClass = "my-custom-class";
    // Act
    const rendered: RenderResult = await render(
      <Button className={customClass}>Custom class button</Button>,
    );
    const button = rendered.getByRole("button").element();
    // Assert
    expect(button.classList).toContain(customClass);
  });
  test("detects click", async () => {
    // Arrange
    const handleClick = vi.fn();

    // Act
    const rendered: RenderResult = await render(
      <Button onClick={handleClick}>Detects click</Button>,
    );
    const button = rendered.getByRole("button");
    await button.click();
    // Assert
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  test("changes on hover", async () => {
    // Arrange

    // Act
    const rendered: RenderResult = await render(
      <Button variant="default">Hover button</Button>,
    );
    const button = rendered.getByRole("button");
    await button.hover();
    // Assert
    expect(button.element().classList).toContain("hover:bg-primary/90");
  });
});
