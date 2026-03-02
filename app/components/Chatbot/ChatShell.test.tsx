import { createRef } from "react";
import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import ChatShell from "./ChatShell";

vi.mock("/logos/small-logo.svg", () => ({
  default: "/logos/small-logo.svg",
}));

describe("ChatShell", () => {
  test("renders header, body, and footer", async () => {
    const onClose = vi.fn();
    const chatContainerRef = createRef<HTMLDivElement>();
    const { getByText, getByLabelText, getByAltText } = await render(
      <ChatShell
        title="Test Chat"
        onClose={onClose}
        chatContainerRef={chatContainerRef}
        footer={<div>Footer content</div>}
      >
        <div>Body content</div>
      </ChatShell>,
    );

    await expect.element(getByText("Test Chat")).toBeInTheDocument();
    await expect.element(getByText("Body content")).toBeInTheDocument();
    await expect.element(getByText("Footer content")).toBeInTheDocument();
    await expect.element(getByAltText("Avatar")).toBeInTheDocument();

    await getByLabelText("Close chat").click();
    expect(onClose).toHaveBeenCalled();
  });
});
