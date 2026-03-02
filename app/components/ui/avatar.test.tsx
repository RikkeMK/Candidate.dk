import { describe, test, expect, vi } from "vitest";
import { Avatar, AvatarImage, AvatarFallback } from "./avatar";
import { render } from "vitest-browser-react";

describe("Avatar", () => {
  test("Component renders successfully", async () => {
    const avatar = await render(
      <Avatar>
        <AvatarFallback>AB</AvatarFallback>
      </Avatar>,
    );
    await expect.element(avatar.getByText("AB")).toBeInTheDocument();
  });

  test("renders the image successfully", async () => {
    // Radix only mounts the img once it has "loaded". Mock so setting src fires load.
    const srcDescriptor = Object.getOwnPropertyDescriptor(
      HTMLImageElement.prototype,
      "src",
    );
    const originalSet = srcDescriptor?.set;
    vi.spyOn(HTMLImageElement.prototype, "src", "set").mockImplementation(
      function (this: HTMLImageElement, value: string) {
        originalSet?.call(this, value);
        queueMicrotask(() => this.dispatchEvent(new Event("load")));
      },
    );
    try {
      const avatar = await render(
        <Avatar>
          <AvatarImage src="user.jpg" alt="User" />
        </Avatar>,
      );
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      const img = avatar.getByRole("img", { name: "User" });
      await expect.element(img).toBeInTheDocument();
      await expect.element(img).toHaveAttribute("alt", "User");
    } finally {
      vi.restoreAllMocks();
    }
  });

  // Bit of the same test as the component renders successfully honestly. C'est la vie
  test("shows fallback when image fails to load", async () => {
    const avatar = await render(
      <Avatar>
        <AvatarImage
          src="https://example.com/does-not-exist-avatar.png"
          alt="User"
        />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>,
    );

    expect(avatar.getByText("JD")).toBeInTheDocument();
  });
});
