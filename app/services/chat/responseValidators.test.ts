import { describe, test, expect } from "vitest";
import { isResponseEmpty, extractResponseContent } from "./responseValidators";

describe("response validation", () => {
  test("is response NOT empty", () => {
    expect(isResponseEmpty("Test")).toBe(false);
  });

  test("is response empty", () => {
    expect(isResponseEmpty("   ")).toBe(true);
  });

  test("check that if you input a string, you get that string as response", () => {
    expect(extractResponseContent("Hej med dig")).toBe("Hej med dig");
  });

  test("if input is object with key 'content', check that you get value as response", () => {
    expect(extractResponseContent({ content: "Hej med dig" })).toBe(
      "Hej med dig",
    );
  });

  test("if input is object with key 'message' is an object with key 'content', check that you get value as response", () => {
    expect(
      extractResponseContent({ message: { content: "Hej med dig" } }),
    ).toBe("Hej med dig");
  });

  test("if input is of an invalid structure, check that response is an empty string", () => {
    expect(
      extractResponseContent({
        randomWord: { withRandomObjectValue: "Hej med dig" },
      }),
    ).toBe("");
  });

  test("any unexpected data should return an empty string", () => {
    expect(extractResponseContent("")).toBe("");
    expect(extractResponseContent(0)).toBe("");
    expect(extractResponseContent(undefined)).toBe("");
    expect(extractResponseContent(null)).toBe("");
    expect(extractResponseContent(true)).toBe("");
    expect(extractResponseContent([])).toBe("");
    expect(extractResponseContent({})).toBe("");
    expect(extractResponseContent({ content: undefined })).toBe("");
    expect(extractResponseContent({ message: { content: undefined } })).toBe(
      "",
    );
  });
});
