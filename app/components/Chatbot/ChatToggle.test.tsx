import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import ChatToggle from "./ChatToggle";

vi.mock("/logos/small-logo.svg", () => ({
  default: "/logos/small-logo.svg",
}));

describe("ChatToggle", () => {
  test("renders toggle button and triggers open", async () => {
    const onOpen = vi.fn();
    const { getByLabelText, getByAltText } = await render(
      <ChatToggle onOpen={onOpen} accentColor="#242887" />,
    );

    await expect
      .element(getByAltText("candidate logo small white"))
      .toBeInTheDocument();

    await getByLabelText("Open chat").click();
    expect(onOpen).toHaveBeenCalled();
  });
});
