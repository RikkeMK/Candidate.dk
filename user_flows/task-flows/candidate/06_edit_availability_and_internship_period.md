# Candidate task flow: Edit availability and internship period

## Goal

A candidate can set job-seeking availability and internship window using profile controls.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Candidate is signed in and on `/my-profile`.

_Act_

1. In the `Searching for...` section (`InternshipPeriod`), click the pencil icon (`Edit Internship period`).
2. If no availability exists yet, click `Choose internship period or full/part-time.` instead.
3. In `Edit internship period` modal (`/my-profile/edit-internship-period`), toggle:
4. `Internship`.
5. `Part-time`.
6. `Full-time`.
7. If internship is enabled, fill `Start` and `End` dates.
8. Click `Save`.
9. Confirm you return to `/my-profile`.
10. Verify the internship/job-seeking summary text is updated.
11. Reopen `Edit Internship period` and confirm toggles/dates are persisted.

_Assert_

- Edit modal is reachable directly from profile section controls.
- Availability flags persist correctly.
- Internship dates persist when internship is enabled.
- Save returns candidate to `/my-profile`.
- After save, candidate can continue iterating availability settings with persisted values.

## Result

Candidate can control availability through a direct section-level edit flow.
