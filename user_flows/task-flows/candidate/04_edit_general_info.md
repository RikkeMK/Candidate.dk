# Candidate task flow: Edit general information

## Goal

A candidate can update core personal, education, language, and contact details from profile workspace.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Candidate is signed in and on `/my-profile`.

_Act_

1. In the `Personal details` card (left column), click the top-right pencil icon (tooltip: `Edit general info`).
2. In the `Edit general details` modal (`/my-profile/general`), edit:
3. `First name` and `Last name`.
4. `Age`.
5. `City` and `Postal code`.
6. `Language` selection.
7. `Current education`.
8. `Portfolio`, `Contact Email`, and `Additional links`.
9. Click `Save`.
10. Confirm modal closes and you return to `/my-profile`.
11. Confirm `Personal details` card shows updated values.
12. Click the same pencil icon again and verify saved values are prefilled.

_Assert_

- Modal opens from the profile card edit icon.
- Save updates `User` and `Candidate` fields where relevant.
- Save redirects back to `/my-profile`.
- Updated details render in owner profile and public preview.
- After save, candidate can immediately reopen and continue editing with persisted values.

## Result

General profile data is editable through a direct in-context click path.
