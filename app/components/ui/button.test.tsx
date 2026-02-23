import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { Button } from "./button";

describe("Button component rendering tests", () => {
  test("renders without error", async () => {
    // Arrange
    const { getByRole } = await render(<Button>Test Button</Button>);
    // Assert
    await expect.element(getByRole("button")).toBeInTheDocument();
  });

  test("renders correct text", async () => {
    // Arrange
    const { getByRole } = await render(<Button>Button label</Button>);
    // Assert
    await expect.element(getByRole("button")).toHaveTextContent("Button label");
  });

  test("renders correct class from secondary variant", async () => {
    // Arrange
    const { getByRole } = await render(
      <Button variant="secondary">Secondary button</Button>,
    );
    // Assert
    await expect.element(getByRole("button")).toHaveClass("bg-secondary");
  });

  test("renders correct class from destructive variant", async () => {
    // Arrange
    const { getByRole } = await render(
      <Button variant="destructive">Destructive button</Button>,
    );
    // Assert
    await expect.element(getByRole("button")).toHaveClass("bg-destructive");
  });

  test("renders correct class from outline variant", async () => {
    // Arrange
    const { getByRole } = await render(
      <Button variant="outline">Outline button</Button>,
    );
    // Assert
    await expect
      .element(getByRole("button"))
      .toHaveClass("border", "bg-background");
  });

  test("renders correct class from link variant", async () => {
    // Arrange
    const { getByRole } = await render(
      <Button variant="link">Link button</Button>,
    );
    // Assert
    await expect.element(getByRole("button")).toHaveClass("underline-offset-4");
  });

  test("does not render incorrect class from variant", async () => {
    // Arrange
    const { getByRole } = await render(
      <Button variant="default">Default button</Button>,
    );
    // Assert
    await expect.element(getByRole("button")).not.toHaveClass("bg-secondary");
  });

  test("renders correct class from sm size", async () => {
    // Arrange
    const { getByRole } = await render(<Button size="sm">Small button</Button>);
    // Assert
    await expect.element(getByRole("button")).toHaveClass("h-8");
  });

  test("renders correct class from xs size", async () => {
    // Arrange
    const { getByRole } = await render(
      <Button size="xs">Extra small button</Button>,
    );
    // Assert
    await expect.element(getByRole("button")).toHaveClass("h-7");
  });

  test("renders correct class from lg size", async () => {
    // Arrange
    const { getByRole } = await render(<Button size="lg">Large button</Button>);
    // Assert
    await expect.element(getByRole("button")).toHaveClass("h-10");
  });
});

describe("Button component interaction tests", () => {
  test("renders as child element when asChild is true", async () => {
    // Arrange
    const CustomLink = (props: React.ComponentProps<"a">) => (
      <a data-testid="custom-link" {...props} />
    );
    const { getByTestId } = await render(
      <Button asChild>
        <CustomLink href="/test">Link text</CustomLink>
      </Button>,
    );
    const link = getByTestId("custom-link");
    // Assert
    await expect.element(link).toBeInTheDocument();
    await expect.element(link).toHaveTextContent("Link text");
    expect(link.element().tagName.toLowerCase()).toBe("a");
  });

  test("renders as disabled when disabled prop is true", async () => {
    // Arrange
    const handleClick = vi.fn();
    const { getByRole } = await render(
      <Button disabled onClick={handleClick}>
        Disabled button
      </Button>,
    );
    // Assert
    await expect.element(getByRole("button")).toBeDisabled();
  });

  test("applies custom className prop", async () => {
    // Arrange
    const { getByRole } = await render(
      <Button className="my-custom-class">Custom class button</Button>,
    );
    // Assert
    await expect.element(getByRole("button")).toHaveClass("my-custom-class");
  });

  test("detects click", async () => {
    // Arrange
    const handleClick = vi.fn();
    const { getByRole } = await render(
      <Button onClick={handleClick}>Detects click</Button>,
    );
    // Act
    await getByRole("button").click();
    // Assert
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  test("changes on hover", async () => {
    // Arrange
    const { getByRole } = await render(
      <Button variant="default">Hover button</Button>,
    );
    // Act
    await getByRole("button").hover();
    // Assert
    await expect
      .element(getByRole("button"))
      .toHaveClass("hover:bg-primary/90");
  });
});
