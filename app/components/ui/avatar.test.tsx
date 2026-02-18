import { describe, test, expect } from "vitest";
import { Avatar, AvatarImage, AvatarFallback } from "./avatar";
import { render } from "vitest-browser-react";

describe("Avatar", () => {
  test("renders the component successfully", async () => {
    // Arrange & Act
    const avatar = await render(
      <Avatar>
        <AvatarImage src="user.jpg" alt="User" />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>,
    );

    // Assert
    expect(avatar.getByText("JD")).toBeDefined();
  });

  test("renders the image successfully", async () => {
    // Arrange & Act
    const avatar = await render(
      <Avatar>
        <AvatarImage src="user.jpg" alt="User" />
      </Avatar>,
    );

    // Assert
    expect(avatar.getByRole("img")).toBeDefined();
  });

  test("renders the fallback successfully", async () => {
    // Arrange & Act
    const avatar = await render(
      <Avatar>
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>,
    );

    // Assert
    expect(avatar.getByText("JD")).toBeDefined();
  });

  test("shows fallback when image fails to load", async () => {
    const avatar = await render(
      <Avatar>
        <AvatarImage src="user.jpg" alt="User" />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>,
    );

    const img = avatar.getByRole("img");
    img.dispatchEvent(new Event("error"));

    expect(await avatar.findByText("JD")).toBeDefined();
  });
});
