import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import ChatIntro from "./ChatIntro";

describe("ChatIntro", () => {
  test("renders candidate intro and triggers prompt", async () => {
    const onSendPrompt = vi.fn();
    const { getByText } = await render(
      <ChatIntro
        mode="candidate"
        messagesCount={0}
        onSendPrompt={onSendPrompt}
      />,
    );

    const promptButton = getByText(
      "Review my profile and suggest improvements",
    );
    await promptButton.click();

    await expect
      .element(
        getByText("Ask about your profile, skills, or career direction."),
      )
      .toBeInTheDocument();
    expect(onSendPrompt).toHaveBeenCalledWith(
      "Review my profile and suggest improvements",
    );
  });

  test("hides candidate intro when messages exist", async () => {
    const { getByText } = await render(
      <ChatIntro mode="candidate" messagesCount={2} onSendPrompt={() => {}} />,
    );

    await expect
      .element(getByText("Review my profile and suggest improvements"))
      .not.toBeInTheDocument();
  });

  test("renders explicit intro props", async () => {
    const { getByText } = await render(
      <ChatIntro
        introText="Hello there"
        prompts={["Prompt one"]}
        footerText="Footer text"
        onSendPrompt={() => {}}
      />,
    );

    await expect.element(getByText("Hello there")).toBeInTheDocument();
    await expect.element(getByText("Prompt one")).toBeInTheDocument();
    await expect.element(getByText("Footer text")).toBeInTheDocument();
  });
});
