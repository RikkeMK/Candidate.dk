import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import CandidateChatMessages from "./CandidateChatMessages";

describe("CandidateChatMessages", () => {
  test("renders user and assistant messages", async () => {
    const { getByText } = await render(
      <CandidateChatMessages
        messages={[
          { type: "user", text: "Hello there" },
          { type: "assistant", text: "Hi! How can I help?" },
        ]}
        errorMessage={null}
        isLoading={false}
      />,
    );

    await expect.element(getByText("Hello there")).toBeInTheDocument();
    await expect.element(getByText("Hi! How can I help?")).toBeInTheDocument();
  });

  test("shows loading indicator", async () => {
    const { getByText } = await render(
      <CandidateChatMessages
        messages={[]}
        errorMessage={null}
        isLoading={true}
      />,
    );

    await expect.element(getByText("Thinking...")).toBeInTheDocument();
  });

  test("shows error message", async () => {
    const { getByText } = await render(
      <CandidateChatMessages
        messages={[]}
        errorMessage="Something went wrong"
        isLoading={false}
      />,
    );

    await expect.element(getByText("Something went wrong")).toBeInTheDocument();
  });
});
