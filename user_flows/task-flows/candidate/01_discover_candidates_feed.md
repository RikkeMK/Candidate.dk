# Candidate task flow: Discover candidates feed

## Goal

A signed-in candidate can browse and filter the candidates feed from the main homepage.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Candidate is signed in and onboarded.
- Candidate is on `/`.

_Act_

1. In top navigation, click `Candidates` to ensure you are on the feed (`/`).
2. In the top filter bar, click one employment chip: `Internship`, `Part-time`, or `Full-time`.
3. In the same bar, click the `Anonymous` switch to toggle anonymous view.
4. In the `Search` input, type a query and wait for auto-search.
5. In the left sidebar, click checkboxes under `Educations`, `Skills`, and `Programs`.
6. Click `Show more` inside a filter section if the option you need is hidden.
7. In results, click a candidate card (image/name/card area) to open profile details.
8. On `/candidates/:id`, click `Candidates` in top navigation to return to feed (`/`).
9. Confirm previously selected filters/search are still applied and continue browsing by clicking another card.

_Assert_

- Feed updates when employment type, search, or sidebar filters change.
- Anonymous switch updates card presentation.
- Candidate cards remain clickable and navigate to `/candidates/:id`.
- Recruiter-only controls (bookmark actions) are not shown for candidate role.
- After viewing a profile, candidate can return to feed and continue discovery without resetting context.

## Result

Candidate can discover profiles through explicit feed controls and click-through navigation.
