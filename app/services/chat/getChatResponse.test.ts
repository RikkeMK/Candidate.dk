import { describe, it, expect, vi } from "vitest";
import { getChatResponse } from "./getChatResponse";

const mockComplete = vi.fn();

vi.mock("~/services/chat/client", () => {
  return {
    requireMistralClient: () => ({
      chat: {
        complete: mockComplete,
      },
    }),
  };
});

describe("getChatResponse", () => {
  it("should return an error message for rate limit responses", async () => {
    mockComplete.mockReset();
    mockComplete.mockResolvedValue({
      choices: [{ message: { content: "Test response" } }],
    });

    const system = "You are a helpful assistant.";

    const history = [
      { role: "user", content: "Hello, who won the world series in 2020?" },
      {
        role: "assistant",
        content: "The Los Angeles Dodgers won the World Series in 2020.",
      },
    ];

    const message = "What about 2021?";

    const result = await getChatResponse(system, history, message);
    expect(result).toEqual({ response: "Test response" });
  });

  it("should return an error message for rate limit responses", async () => {
    mockComplete.mockReset();
    mockComplete.mockRejectedValue({ status: 429 });

    const system = "You are a helpful assistant.";

    const history = [
      { role: "user", content: "Hello, who won the world series in 2020?" },
      {
        role: "assistant",
        content: "The Los Angeles Dodgers won the World Series in 2020.",
      },
    ];

    const message = "What about 2021?";

    const result = await getChatResponse(system, history, message);
    expect(result).toEqual({
      error:
        "The chat is currently busy due to high traffic. Please wait a moment and try again.",
    });
  });
});
