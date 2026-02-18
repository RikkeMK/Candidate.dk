import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import NewUserBadge from "./NewUserBadge";

describe("NewUserBadge", () => {
  // The component uses current time to decide if a user is "new".
  // Freeze time so these tests stay stable.
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-02-18T12:00:00.000Z"));
  });

  // Reset timers so this file does not affect other tests.
  afterEach(() => {
    vi.useRealTimers();
  });

  test("does not render when createdAt is missing", async () => {
    // Without createdAt, the badge should not render.
    const screen = await render(<NewUserBadge />);

    // query() returns null when the element is missing.
    expect(
      screen.getByRole("img", { name: "New user badge" }).query(),
    ).toBeNull();
  });

  test("does not render for users older than 7 days", async () => {
    // Older than 7 days means not a new user.
    const screen = await render(
      <NewUserBadge createdAt="2026-02-01T12:00:00.000Z" />,
    );
    expect(
      screen.getByRole("img", { name: "New user badge" }).query(),
    ).toBeNull();
  });

  test("renders for recently joined users", async () => {
    // Within 7 days means the badge should show.
    const screen = await render(
      <NewUserBadge createdAt="2026-02-16T12:00:00.000Z" />,
    );

    // Check that the accessible badge element exists.
    await expect
      .element(screen.getByRole("img", { name: "New user badge" }))
      .toBeInTheDocument();
  });

  test("shows tooltip on hover", async () => {
    // Radix tooltip uses timers internally, so use real timers in this test.
    vi.useRealTimers();

    // Use current time to guarantee a "new user" for this interaction test.
    const screen = await render(
      <NewUserBadge createdAt={new Date().toISOString()} />,
    );

    // Hover badge -> tooltip appears.
    const badge = screen.getByRole("img", { name: "New user badge" });
    await badge.hover();

    await expect.element(screen.getByRole("tooltip")).toBeInTheDocument();
  });
});
