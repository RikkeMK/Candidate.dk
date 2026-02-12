import { describe, it, expect, vi, beforeEach } from "vitest";
import { loader } from "~/routes/candidate/candidate";

const mockCandidateDoc = {
  _id: "123",
  userId: { _id: "user-1", firstName: "John", lastName: "Doe" },
  skills: [],
  programs: [],
  personalCompetences: [],
  timeline: [],
  prompts: [],
  attachments: [],
  projects: [],
  visible: true,
};

const chainableFindById = {
  populate: vi.fn().mockReturnThis(),
  lean: vi.fn().mockResolvedValue(mockCandidateDoc),
};

const chainableFind = {
  select: vi.fn().mockReturnThis(),
  populate: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  lean: vi.fn().mockResolvedValue([]),
};

vi.mock("~/db/models/Candidate", () => ({
  default: {
    findById: vi.fn(() => chainableFindById),
    find: vi.fn(() => chainableFind),
  },
}));

vi.mock("~/services/auth.server", () => ({
  requireUser: vi.fn().mockResolvedValue(null),
}));

describe("candidate route loader", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    chainableFindById.lean.mockResolvedValue(mockCandidateDoc);
    chainableFind.lean.mockResolvedValue([]);
  });

  it("returns candidate, similarCandidates, and currentUser", async () => {
    const request = new Request("http://test");
    const result = await loader({
      params: { id: "123" },
      request,
    } as Parameters<typeof loader>[0]);

    expect(result).toHaveProperty("candidate", mockCandidateDoc);
    expect(result).toHaveProperty("similarCandidates", []);
    expect(result).toHaveProperty("currentUser", null);
  });

  it("throws Response when candidate is not found", async () => {
    chainableFindById.lean.mockResolvedValue(null);

    const request = new Request("http://test");
    const resultPromise = loader({
      params: { id: "nonexistent" },
      request,
    } as Parameters<typeof loader>[0]);

    await expect(resultPromise).rejects.toBeInstanceOf(Response);
    const response = (await resultPromise.catch((r) => r)) as Response;
    expect(response.status).toBe(404);
    expect(response.statusText).toBe("Candidate not found");
  });
});
