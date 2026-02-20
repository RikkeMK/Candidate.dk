import { describe, expect, it } from "vitest";
import {
  buildSystemPrompt,
  combinePromptParts,
  truncateContext,
  type PromptTemplate,
} from "./promptBuilders";

describe("promptBuilders", () => {
  it("builds system prompt with default role", () => {
    expect(buildSystemPrompt()).toBe(
      "You are a helpful assistant for the Kandidatportalen platform.",
    );
  });

  it("builds system prompt with custom role", () => {
    expect(buildSystemPrompt("coach")).toBe(
      "You are a helpful coach for the Kandidatportalen platform.",
    );
  });

  it("combines prompt parts with expected formatting", () => {
    const template: PromptTemplate = {
      systemPrompt: "SYS",
      context: "CTX",
      userQuery: "What now?",
    };

    expect(combinePromptParts(template)).toBe(
      "SYS\n\nCTX\n\nUser Question: What now?",
    );
  });

  it("truncates context when too long", () => {
    const input = "a".repeat(10);
    expect(truncateContext(input, 5)).toBe("aaaaa");
  });

  it("returns original context when shorter than limit", () => {
    expect(truncateContext("short", 10)).toBe("short");
  });

  it("handles empty strings and zero length", () => {
    expect(truncateContext("", 10)).toBe("");
    expect(truncateContext("text", 0)).toBe("");
  });
});
