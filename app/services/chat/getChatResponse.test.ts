import { describe, it, expect, vi } from "vitest";
import { getChatResponse } from "./getChatResponse";

vi.mock("~/services/chat/client", () => {
  return {
    requireMistralClient: () => ({
      chat: {
        complete: vi.fn().mockResolvedValue({
          choices: [{ message: { content: "Test response" } }],
        }),
      },
    }),
  };
});

describe("getChatResponse", () => {
  it("should return a response", async () => {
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
    expect(result).toBe("Test response");
  });
});
