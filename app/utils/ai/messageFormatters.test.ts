import { describe, expect, test } from "vitest";
import {
  formatUserMessage,
  formatSystemMessage,
  formatAssistantMessage,
  formatToolMessage,
  sanitizeInput,
  buildConversationHistory,
  type ChatMessage,
  type ToolMessage,
} from "./messageFormatters";

describe("Message Formatters", () => {
  describe("formatUserMessage", () => {
    test("should create correct message structure", () => {
      const content = "Hello world";
      const message = formatUserMessage(content);

      expect(message).toEqual({
        role: "user",
        content: "Hello world",
        timestamp: expect.any(Date),
      });
      expect(message.role).toBe("user");
      expect(message.content).toBe("Hello world");
      expect(message.timestamp).toBeInstanceOf(Date);
    });

    test("should trim whitespace from content", () => {
      const message = formatUserMessage("  Hello world  ");
      expect(message.content).toBe("Hello world");
    });

    test("should sanitize input", () => {
      const message = formatUserMessage("Hello\x00world");
      expect(message.content).toBe("Helloworld");
    });
  });

  describe("formatSystemMessage", () => {
    test("should create correct message structure", () => {
      const content = "You are a helpful assistant";
      const message = formatSystemMessage(content);

      expect(message).toEqual({
        role: "system",
        content: "You are a helpful assistant",
        timestamp: expect.any(Date),
      });
    });

    test("should sanitize input", () => {
      const message = formatSystemMessage("System\x01prompt");
      expect(message.content).toBe("Systemprompt");
    });
  });

  describe("formatAssistantMessage", () => {
    test("should create correct message structure", () => {
      const content = "I can help you with that";
      const message = formatAssistantMessage(content);

      expect(message).toEqual({
        role: "assistant",
        content: "I can help you with that",
        timestamp: expect.any(Date),
      });
    });

    test("should sanitize input", () => {
      const message = formatAssistantMessage("Response\x02text");
      expect(message.content).toBe("Responsetext");
    });
  });

  describe("formatToolMessage", () => {
    test("should create correct message structure", () => {
      const message = formatToolMessage(
        "search_candidates",
        "Found 5 candidates",
        "call_123",
      );

      expect(message).toEqual({
        role: "tool",
        name: "search_candidates",
        content: "Found 5 candidates",
        toolCallId: "call_123",
        timestamp: expect.any(Date),
      });
    });

    test("should sanitize content", () => {
      const message = formatToolMessage("tool", "Data\x03here", "call_456");
      expect(message.content).toBe("Datahere");
    });
  });

  describe("sanitizeInput", () => {
    test("should return empty string for non-string input", () => {
      expect(sanitizeInput(null as any)).toBe("");
      expect(sanitizeInput(undefined as any)).toBe("");
      expect(sanitizeInput(123 as any)).toBe("");
    });

    test("should trim whitespace", () => {
      expect(sanitizeInput("  hello  ")).toBe("hello");
    });

    test("should remove control characters", () => {
      expect(sanitizeInput("hello\x00\x01\x02world")).toBe("helloworld");
      expect(sanitizeInput("hello\x08\x0B\x0Cworld")).toBe("helloworld");
    });

    test("should preserve newlines and tabs", () => {
      expect(sanitizeInput("hello\nworld\t")).toBe("hello\nworld\t");
    });

    test("should truncate very long messages", () => {
      const longString = "a".repeat(10001);
      const result = sanitizeInput(longString);
      expect(result.length).toBe(10003); // 10000 + "..."
      expect(result.endsWith("...")).toBe(true);
    });

    test("should handle edge cases", () => {
      expect(sanitizeInput("")).toBe("");
      expect(sanitizeInput("   ")).toBe("");
    });
  });

  describe("buildConversationHistory", () => {
    test("should convert previous messages to ChatMessage format", () => {
      const previousMessages = [
        { type: "user" as const, text: "Hello" },
        { type: "assistant" as const, text: "Hi there!" },
        { type: "user" as const, text: "How are you?" },
      ];

      const history = buildConversationHistory(previousMessages);

      expect(history).toHaveLength(3);
      expect(history[0]).toEqual({
        role: "user",
        content: "Hello",
        timestamp: expect.any(Date),
      });
      expect(history[1]).toEqual({
        role: "assistant",
        content: "Hi there!",
        timestamp: expect.any(Date),
      });
      expect(history[2]).toEqual({
        role: "user",
        content: "How are you?",
        timestamp: expect.any(Date),
      });
    });

    test("should sanitize all message texts", () => {
      const previousMessages = [
        { type: "user" as const, text: "Hello\x00world" },
      ];

      const history = buildConversationHistory(previousMessages);
      expect(history[0].content).toBe("Helloworld");
    });

    test("should handle empty message array", () => {
      const history = buildConversationHistory([]);
      expect(history).toEqual([]);
    });

    test("should handle large number of messages", () => {
      const messages = Array.from({ length: 100 }, (_, i) => ({
        type: (i % 2 === 0 ? "user" : "assistant") as "user" | "assistant",
        text: `Message ${i}`,
      }));

      const history = buildConversationHistory(messages);
      expect(history).toHaveLength(100);
      expect(history[0].role).toBe("user");
      expect(history[1].role).toBe("assistant");
    });
  });
});
