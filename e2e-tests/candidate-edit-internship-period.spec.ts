import { candidateTest, expect, Candidate } from "./fixtures/user";

candidateTest(
  "candidate can save internship period from profile edit dialog",
  async ({ page, candidate }) => {
    // Capture the existing DB values so this test can clean up after itself.
    const originalState = {
      internshipSearching: candidate.internship?.searching ?? false,
      internshipStart: candidate.internship?.start
        ? new Date(candidate.internship.start)
        : null,
      internshipEnd: candidate.internship?.end
        ? new Date(candidate.internship.end)
        : null,
      partTimeSearching: candidate.partTime?.searching ?? false,
      fullTimeSearching: candidate.fullTime?.searching ?? false,
    };

    const start = Date.UTC(2026, 1, 5, 0, 0, 0, 0);
    const end = Date.UTC(2026, 1, 7, 0, 0, 0, 0);
    const formatDisplayedDate = (timestamp: number): string =>
      new Date(timestamp).toLocaleDateString("en-GB");
    const expectedInternshipPeriodText = `Internship period: ${formatDisplayedDate(start)} - ${formatDisplayedDate(end)}`;

    try {
      // Open the profile page and launch the internship edit dialog.
      await page.goto("/my-profile");

      await page.getByRole("link", { name: "Edit Internship period" }).click();
      await expect(
        page.getByRole("heading", { name: "Edit internship period" }),
      ).toBeVisible();

      const internshipCheckbox = page.getByRole("checkbox", {
        name: "Internship",
      });
      // Toggle only if needed so the test works with different fixture states.
      if ((await internshipCheckbox.getAttribute("aria-checked")) !== "true") {
        await internshipCheckbox.click();
      }

      // Set the hidden form values directly to keep the e2e smoke test stable.
      await page.locator('input[name="start"]').evaluate((element, value) => {
        (element as HTMLInputElement).value = String(value);
      }, start);
      await page.locator('input[name="end"]').evaluate((element, value) => {
        (element as HTMLInputElement).value = String(value);
      }, end);

      await page.getByRole("button", { name: "Save" }).click();

      // Verify the profile shows the saved internship period after the redirect.
      await expect(page).toHaveURL(/\/my-profile$/);
      await expect(
        page.locator("p:visible", {
          hasText: expectedInternshipPeriodText,
        }),
      ).toBeVisible();

      // Reopen the dialog and check the hidden submitted values round-trip correctly.
      await page.getByRole("link", { name: "Edit Internship period" }).click();
      await expect(page.locator('input[name="start"]')).toHaveValue(
        String(start),
      );
      await expect(page.locator('input[name="end"]')).toHaveValue(String(end));
    } finally {
      // Always restore the original candidate values to avoid cross-test pollution.
      await Candidate.updateOne(
        { _id: candidate._id },
        {
          $set: {
            "internship.searching": originalState.internshipSearching,
            "internship.start": originalState.internshipStart,
            "internship.end": originalState.internshipEnd,
            "partTime.searching": originalState.partTimeSearching,
            "fullTime.searching": originalState.fullTimeSearching,
          },
        },
      );
    }
  },
);
