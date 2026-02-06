import { describe, expect, test } from "vitest";
import {
  parsePort,
  parseBoolean,
  parseCommaSeparatedList,
  parseDatabaseUrl,
  parseDatabaseName,
} from "./configParsers";

describe("configParsers", () => {
  describe("parsePort", () => {
    test("returns parsed port for valid string", () => {
      expect(parsePort("5173")).toBe(5173);
      expect(parsePort("80")).toBe(80);
      expect(parsePort("65535")).toBe(65535);
    });

    test("returns default for undefined or empty", () => {
      expect(parsePort(undefined)).toBe(5173);
      expect(parsePort(undefined, 8080)).toBe(8080);
      expect(parsePort("")).toBe(5173);
      expect(parsePort("   ")).toBe(5173);
    });

    test("returns default for invalid numeric string", () => {
      expect(parsePort("abc")).toBe(5173);
      expect(parsePort("3.14")).toBe(5173);
      expect(parsePort("")).toBe(5173);
    });

    test("edge case: 0 returns default", () => {
      expect(parsePort("0")).toBe(5173);
      expect(parsePort("0", 8080)).toBe(8080);
    });

    test("edge case: negative returns default", () => {
      expect(parsePort("-1")).toBe(5173);
      expect(parsePort("-80")).toBe(5173);
    });

    test("edge case: port > 65535 returns default", () => {
      expect(parsePort("65536")).toBe(5173);
      expect(parsePort("99999")).toBe(5173);
    });

    test("accepts port with surrounding whitespace", () => {
      expect(parsePort("  5173  ")).toBe(5173);
    });
  });

  describe("parseBoolean", () => {
    test("true representations return true", () => {
      expect(parseBoolean("true")).toBe(true);
      expect(parseBoolean("TRUE")).toBe(true);
      expect(parseBoolean("True")).toBe(true);
      expect(parseBoolean("1")).toBe(true);
      expect(parseBoolean("yes")).toBe(true);
      expect(parseBoolean("YES")).toBe(true);
    });

    test("false representations return false", () => {
      expect(parseBoolean("false")).toBe(false);
      expect(parseBoolean("FALSE")).toBe(false);
      expect(parseBoolean("0")).toBe(false);
      expect(parseBoolean("no")).toBe(false);
      expect(parseBoolean("No")).toBe(false);
    });

    test("undefined returns default", () => {
      expect(parseBoolean(undefined)).toBe(false);
      expect(parseBoolean(undefined, true)).toBe(true);
    });

    test("unrecognized value returns default", () => {
      expect(parseBoolean("maybe")).toBe(false);
      expect(parseBoolean("maybe", true)).toBe(true);
      expect(parseBoolean("")).toBe(false);
      expect(parseBoolean("2")).toBe(false);
    });

    test("whitespace around value is trimmed", () => {
      expect(parseBoolean("  true  ")).toBe(true);
      expect(parseBoolean("  false  ")).toBe(false);
    });
  });

  describe("parseCommaSeparatedList", () => {
    test("returns array of trimmed items", () => {
      expect(parseCommaSeparatedList("a,b,c")).toEqual(["a", "b", "c"]);
      expect(parseCommaSeparatedList("foo, bar , baz")).toEqual([
        "foo",
        "bar",
        "baz",
      ]);
    });

    test("returns empty array for undefined or empty string", () => {
      expect(parseCommaSeparatedList(undefined)).toEqual([]);
      expect(parseCommaSeparatedList("")).toEqual([]);
      expect(parseCommaSeparatedList("   ")).toEqual([]);
    });

    test("filters out empty segments", () => {
      expect(parseCommaSeparatedList("a,,b")).toEqual(["a", "b"]);
      expect(parseCommaSeparatedList(",a,b,")).toEqual(["a", "b"]);
    });

    test("single item returns one-element array", () => {
      expect(parseCommaSeparatedList("only")).toEqual(["only"]);
    });
  });

  describe("parseDatabaseUrl", () => {
    test("returns URL for valid mongodb URLs", () => {
      expect(parseDatabaseUrl("mongodb://localhost:27017/mydb")).toBe(
        "mongodb://localhost:27017/mydb",
      );
      expect(parseDatabaseUrl("mongodb+srv://cluster.net/db")).toBe(
        "mongodb+srv://cluster.net/db",
      );
    });

    test("returns null for undefined or empty", () => {
      expect(parseDatabaseUrl(undefined)).toBe(null);
      expect(parseDatabaseUrl("")).toBe(null);
      expect(parseDatabaseUrl("   ")).toBe(null);
    });

    test("returns null for invalid or non-MongoDB URLs", () => {
      expect(parseDatabaseUrl("http://localhost")).toBe(null);
      expect(parseDatabaseUrl("not-a-url")).toBe(null);
      expect(parseDatabaseUrl("mongodb://")).toBe(null);
    });

    test("edge case: malformed URL returns null", () => {
      expect(parseDatabaseUrl("mongodb://:27017")).toBe(null);
      expect(parseDatabaseUrl("://missing-protocol")).toBe(null);
    });

    test("edge case: trims whitespace and returns valid URL", () => {
      expect(
        parseDatabaseUrl("  mongodb://localhost:27017/app  "),
      ).toBe("mongodb://localhost:27017/app");
    });
  });

  describe("parseDatabaseName", () => {
    test("returns trimmed non-empty string", () => {
      expect(parseDatabaseName("mydb")).toBe("mydb");
      expect(parseDatabaseName("  mydb  ")).toBe("mydb");
    });

    test("returns null for undefined or empty", () => {
      expect(parseDatabaseName(undefined)).toBe(null);
      expect(parseDatabaseName("")).toBe(null);
      expect(parseDatabaseName("   ")).toBe(null);
    });
  });

  describe("edge cases: special characters", () => {
    test("parseCommaSeparatedList: values with special chars", () => {
      expect(parseCommaSeparatedList("a-b, c_d, e.f")).toEqual([
        "a-b",
        "c_d",
        "e.f",
      ]);
    });

    test("parseDatabaseUrl: URL with special characters in path", () => {
      const url = "mongodb://localhost:27017/my_db-name";
      expect(parseDatabaseUrl(url)).toBe(url);
    });

    test("parsePort: leading zeros (valid range)", () => {
      expect(parsePort("080")).toBe(80);
    });
  });
});
