import { describe, expect, test, vi, afterEach } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent, locators } from "vitest/browser";
import BookmarkToggle from "../BookmarkToggle";

let fetcherState = "idle";
let fetcherData: any = null;

vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useFetcher: () => ({
      Form: ({ children, ...props }: any) => (
        <form
          {...props}
          onSubmit={async (e: any) => {
            e.preventDefault();
            fetcherState = "submitting";
            await new Promise((resolve) => setTimeout(resolve, 0));
            fetcherState = "idle";
            fetcherData = { ok: true, isBookmarked: true };
          }}
        >
          {children}
        </form>
      ),
      get state() {
        return fetcherState;
      },
      get data() {
        return fetcherData;
      },
    }),
  };
});

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("BookmarkToggle component test", () => {
  afterEach(() => {
    vi.clearAllMocks();
    fetcherState = "idle";
    fetcherData = null;
  });

  test("should change icon fill color when bookmark button is clicked", async () => {
    const screen = await render(
      <BookmarkToggle candidateId="111" isBookmarked={false} />,
    );

    // const button = screen.getByRole("button");
    const button: locators = rendered.getByText("Bookmark sejcandidate"); 
    console.log( button)
    
    const svg = button.("svg");

    // Initial state: not bookmarked
    expect(svg).toHaveAttribute("fill", "none");

    // Click the button
    await userEvent.click(button);

    // Wait a bit for the state to update
    await new Promise((resolve) => setTimeout(resolve, 10));

    // After click: bookmarked (fill changes to currentColor)
    expect(svg).toHaveAttribute("fill", "currentColor");
  });
});
