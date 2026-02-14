import { describe, expect, test } from "vitest";
import {
  extractCandidateName,
  extractCandidateEducation,
  extractCandidateSkills,
  extractCandidatePrograms,
  extractCandidatePersonalCompetences,
  formatTitleList,
  formatTimelineEntry,
  buildUserInfo,
  buildCandidateContext,
} from "./candidateContextBuilders";

describe("Candidate Context Builders", () => {
  describe("extractCandidateName", () => {
    test("should return full name when both parts present", () => {
      expect(extractCandidateName({ firstName: "John", lastName: "Doe" })).toBe(
        "John Doe",
      );
    });

    test("should return first name only when lastName is missing", () => {
      expect(extractCandidateName({ firstName: "John" })).toBe("John");
    });

    test("should return last name only when firstName is missing", () => {
      expect(extractCandidateName({ lastName: "Doe" })).toBe("Doe");
    });

    test('should return "Anonymous" when both are missing', () => {
      expect(extractCandidateName({})).toBe("Anonymous");
    });

    test('should return "Anonymous" when both are empty strings', () => {
      expect(extractCandidateName({ firstName: "", lastName: "" })).toBe(
        "Anonymous",
      );
    });

    test('should return "Anonymous" for null input', () => {
      expect(extractCandidateName(null)).toBe("Anonymous");
    });

    test('should return "Anonymous" for undefined input', () => {
      expect(extractCandidateName(undefined)).toBe("Anonymous");
    });

    test("should trim whitespace from names", () => {
      expect(
        extractCandidateName({ firstName: "  John  ", lastName: "  Doe  " }),
      ).toBe("John Doe");
    });
  });

  describe("extractCandidateEducation", () => {
    test("should extract education title", () => {
      expect(
        extractCandidateEducation({ educationId: { title: "BSc CS" } }),
      ).toBe("BSc CS");
    });

    test("should return empty string when educationId is null", () => {
      expect(extractCandidateEducation({ educationId: null })).toBe("");
    });

    test("should return empty string when educationId is undefined", () => {
      expect(extractCandidateEducation({})).toBe("");
    });

    test("should return empty string for null candidate", () => {
      expect(extractCandidateEducation(null)).toBe("");
    });

    test('should return "N/A" when title is missing', () => {
      expect(extractCandidateEducation({ educationId: {} })).toBe("N/A");
    });
  });

  describe("extractCandidateSkills", () => {
    test("should extract skill titles", () => {
      expect(
        extractCandidateSkills({
          skills: [{ title: "React" }, { title: "TypeScript" }],
        }),
      ).toEqual(["React", "TypeScript"]);
    });

    test("should return empty array when skills is empty", () => {
      expect(extractCandidateSkills({ skills: [] })).toEqual([]);
    });

    test("should return empty array when skills is undefined", () => {
      expect(extractCandidateSkills({})).toEqual([]);
    });

    test("should return empty array for null candidate", () => {
      expect(extractCandidateSkills(null)).toEqual([]);
    });

    test("should filter out falsy titles", () => {
      expect(
        extractCandidateSkills({
          skills: [{ title: "React" }, { title: "" }, { title: null }, {}],
        }),
      ).toEqual(["React"]);
    });

    test("should handle single skill", () => {
      expect(extractCandidateSkills({ skills: [{ title: "Python" }] })).toEqual(
        ["Python"],
      );
    });

    test("should handle many skills (10+)", () => {
      const skills = Array.from({ length: 12 }, (_, i) => ({
        title: `Skill ${i}`,
      }));
      const result = extractCandidateSkills({ skills });
      expect(result).toHaveLength(12);
      expect(result[0]).toBe("Skill 0");
      expect(result[11]).toBe("Skill 11");
    });
  });

  describe("extractCandidatePrograms", () => {
    test("should extract program titles", () => {
      expect(
        extractCandidatePrograms({
          programs: [{ title: "Figma" }, { title: "Photoshop" }],
        }),
      ).toEqual(["Figma", "Photoshop"]);
    });

    test("should return empty array when programs is empty", () => {
      expect(extractCandidatePrograms({ programs: [] })).toEqual([]);
    });

    test("should return empty array for null candidate", () => {
      expect(extractCandidatePrograms(null)).toEqual([]);
    });

    test("should filter out falsy titles", () => {
      expect(
        extractCandidatePrograms({
          programs: [{ title: "Figma" }, { title: "" }, {}],
        }),
      ).toEqual(["Figma"]);
    });
  });

  describe("extractCandidatePersonalCompetences", () => {
    test("should extract competence titles", () => {
      expect(
        extractCandidatePersonalCompetences({
          personalCompetences: [{ title: "Leadership" }, { title: "Teamwork" }],
        }),
      ).toEqual(["Leadership", "Teamwork"]);
    });

    test("should return empty array when personalCompetences is empty", () => {
      expect(
        extractCandidatePersonalCompetences({ personalCompetences: [] }),
      ).toEqual([]);
    });

    test("should return empty array for null candidate", () => {
      expect(extractCandidatePersonalCompetences(null)).toEqual([]);
    });

    test("should filter out falsy titles", () => {
      expect(
        extractCandidatePersonalCompetences({
          personalCompetences: [{ title: "Leadership" }, { title: null }, {}],
        }),
      ).toEqual(["Leadership"]);
    });
  });

  describe("formatTitleList", () => {
    test("should return empty string for empty array", () => {
      expect(formatTitleList([])).toBe("");
    });

    test("should return single item as-is", () => {
      expect(formatTitleList(["React"])).toBe("React");
    });

    test("should join 3 items with comma and space", () => {
      expect(formatTitleList(["React", "Vue", "Angular"])).toBe(
        "React, Vue, Angular",
      );
    });

    test("should handle 10+ items", () => {
      const items = Array.from({ length: 12 }, (_, i) => `Item ${i}`);
      const result = formatTitleList(items);
      expect(result).toBe(items.join(", "));
      expect(result.split(", ")).toHaveLength(12);
    });
  });

  describe("formatTimelineEntry", () => {
    test("should format complete timeline entry", () => {
      const event = {
        start: new Date("2023-01-15"),
        end: new Date("2024-06-01"),
        eventtype: "work",
        title: "Developer",
        place: "Company",
        description: "Built things",
      };
      const result = formatTimelineEntry(event, 0);
      expect(result).toContain("1.");
      expect(result).toContain("[work]");
      expect(result).toContain("Developer");
      expect(result).toContain("Company");
      expect(result).toContain(": Built things");
    });

    test('should use "Present" when end is missing', () => {
      const event = {
        start: new Date("2023-01-15"),
        eventtype: "work",
        title: "Developer",
        place: "Company",
      };
      const result = formatTimelineEntry(event, 0);
      expect(result).toContain("Present");
    });

    test("should use empty string when start is missing", () => {
      const event = {
        eventtype: "work",
        title: "Developer",
        place: "Company",
      };
      const result = formatTimelineEntry(event, 0);
      expect(result).toContain("( - Present)");
    });

    test('should default eventtype to "experience"', () => {
      const event = { title: "Dev", place: "Co" };
      const result = formatTimelineEntry(event, 0);
      expect(result).toContain("[experience]");
    });

    test('should default title to "Untitled"', () => {
      const event = { place: "Co" };
      const result = formatTimelineEntry(event, 0);
      expect(result).toContain("Untitled");
    });

    test('should default place to "Unknown"', () => {
      const event = { title: "Dev" };
      const result = formatTimelineEntry(event, 0);
      expect(result).toContain("Unknown");
    });

    test("should omit description when missing", () => {
      const event = { title: "Dev", place: "Co" };
      const result = formatTimelineEntry(event, 0);
      expect(result).not.toContain(": ");
    });

    test("should format index correctly (0-based to 1-based)", () => {
      const event = { title: "Dev", place: "Co" };
      expect(formatTimelineEntry(event, 0)).toContain("  1.");
      expect(formatTimelineEntry(event, 4)).toContain("  5.");
      expect(formatTimelineEntry(event, 9)).toContain("  10.");
    });
  });

  describe("buildUserInfo", () => {
    test("should build complete user info string", () => {
      const result = buildUserInfo({
        firstName: "John",
        lastName: "Doe",
        role: "candidate",
      });
      expect(result).toBe(
        "User profile:\\n- Name: John Doe\\n- Role: candidate\\n",
      );
    });

    test("should handle missing role", () => {
      const result = buildUserInfo({ firstName: "John", lastName: "Doe" });
      expect(result).toContain("- Role: \\n");
    });

    test("should handle null userData", () => {
      const result = buildUserInfo(null);
      expect(result).toContain("- Name: ");
    });

    test("should handle empty userData", () => {
      const result = buildUserInfo({});
      expect(result).toContain("- Name: ");
    });
  });

  describe("buildCandidateContext", () => {
    test("should return empty string for null candidate", () => {
      expect(buildCandidateContext(null)).toBe("");
    });

    test("should return empty string for undefined candidate", () => {
      expect(buildCandidateContext(undefined)).toBe("");
    });

    test('should start with "Candidate profile:" header', () => {
      expect(buildCandidateContext({})).toMatch(/^Candidate profile:/);
    });

    test("should include education when present", () => {
      const result = buildCandidateContext({
        educationId: { title: "BSc Computer Science" },
      });
      expect(result).toContain("- Education: BSc Computer Science");
    });

    test("should default education to N/A when title missing", () => {
      const result = buildCandidateContext({
        educationId: {},
      });
      expect(result).toContain("- Education: N/A");
    });

    test("should exclude education when missing", () => {
      const result = buildCandidateContext({});
      expect(result).not.toContain("Education");
    });

    test("should include skills when present", () => {
      const result = buildCandidateContext({
        skills: [{ title: "React" }, { title: "Vue" }],
      });
      expect(result).toContain("- Skills: React, Vue");
    });

    test("should exclude skills when empty", () => {
      const result = buildCandidateContext({ skills: [] });
      expect(result).not.toContain("Skills");
    });

    test("should include programs when present", () => {
      const result = buildCandidateContext({
        programs: [{ title: "Figma" }],
      });
      expect(result).toContain("- Programs: Figma");
    });

    test("should include personal competences when present", () => {
      const result = buildCandidateContext({
        personalCompetences: [{ title: "Leadership" }],
      });
      expect(result).toContain("- Personal Competences: Leadership");
    });

    test("should include description when present", () => {
      const result = buildCandidateContext({ description: "A great dev" });
      expect(result).toContain("- Description: A great dev");
    });

    test("should include seeking when present", () => {
      const result = buildCandidateContext({ seeking: "Full-time" });
      expect(result).toContain("- Seeking: Full-time");
    });

    test("should include city when present", () => {
      const result = buildCandidateContext({ city: "Copenhagen" });
      expect(result).toContain("- City: Copenhagen");
    });

    test("should include age when present", () => {
      const result = buildCandidateContext({ age: 25 });
      expect(result).toContain("- Age: 25");
    });

    test("should include timeline when present", () => {
      const result = buildCandidateContext({
        timeline: [
          {
            start: new Date("2023-01-15"),
            end: new Date("2024-06-01"),
            eventtype: "work",
            title: "Developer",
            place: "Company",
          },
        ],
      });
      expect(result).toContain("- Experience Timeline:");
      expect(result).toContain("[work]");
      expect(result).toContain("Developer");
    });

    test("should handle candidate with only some fields", () => {
      const result = buildCandidateContext({
        city: "Aarhus",
        seeking: "Internship",
      });
      expect(result).toContain("Candidate profile:");
      expect(result).toContain("- City: Aarhus");
      expect(result).toContain("- Seeking: Internship");
      expect(result).not.toContain("Education");
      expect(result).not.toContain("Skills");
      expect(result).not.toContain("Timeline");
    });

    test("should build complete context with all fields", () => {
      const candidate = {
        educationId: { title: "Multimedia Design" },
        skills: [{ title: "React" }, { title: "TypeScript" }],
        programs: [{ title: "Figma" }],
        personalCompetences: [{ title: "Teamwork" }],
        description: "Passionate developer",
        seeking: "Full-time position",
        city: "Copenhagen",
        age: 28,
        timeline: [
          {
            start: new Date("2022-01-01"),
            end: new Date("2023-12-31"),
            eventtype: "work",
            title: "Frontend Dev",
            place: "TechCo",
            description: "Built web apps",
          },
        ],
      };
      const result = buildCandidateContext(candidate);
      expect(result).toContain("Candidate profile:");
      expect(result).toContain("- Education: Multimedia Design");
      expect(result).toContain("- Skills: React, TypeScript");
      expect(result).toContain("- Programs: Figma");
      expect(result).toContain("- Personal Competences: Teamwork");
      expect(result).toContain("- Description: Passionate developer");
      expect(result).toContain("- Seeking: Full-time position");
      expect(result).toContain("- City: Copenhagen");
      expect(result).toContain("- Age: 28");
      expect(result).toContain("- Experience Timeline:");
    });
  });
});
