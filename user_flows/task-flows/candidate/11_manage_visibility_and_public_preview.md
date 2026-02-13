# Candidate task flow: Manage visibility and public preview

## Goal

A candidate can control discoverability and validate the public profile before publishing.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Candidate is signed in and on `/my-profile`.

_Act_

1. In `Visible profile` / `Hidden profile` card, click the central visibility switch between `EyeOff` and `Eye`.
2. If switching to hidden triggers modal, choose a reason and click `Submit` (or click `Skip`).
3. Click `Preview profile` button on the profile page.
4. Verify public profile view at `/candidates/:id`.
5. Click `Edit profile` to return to `/my-profile`.
6. Confirm visibility card state (`Visible profile`/`Hidden profile`) matches your latest toggle.
7. Toggle visibility again to confirm you can continue controlling publish state without leaving the page.

_Assert_

- Visibility switch persists `visible` state.
- Hide reason modal appears under expected conditions and logs selected reason.
- `Preview profile` and `Edit profile` create a reliable owner <-> public loop.
- Public preview reflects latest saved profile content.
- After visibility changes, candidate can continue profile editing/publishing in the same session.

## Result

Candidate can safely control profile exposure and validate public output.
