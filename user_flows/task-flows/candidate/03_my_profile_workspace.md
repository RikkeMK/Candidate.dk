# Candidate task flow: My profile workspace

## Goal

A candidate can enter `/my-profile` and use it as the hub for profile improvements.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Candidate is signed in and onboarded.

_Act_

1. In the navbar, click your avatar/menu icon (top-right).
2. In the dropdown, click `Profile`.
3. Confirm landing page is `/my-profile`.
4. In the `Improve your profile` card, click to expand and see missing sections.
5. Click one suggested section link from `Complete these sections`.
6. In opened edit modal/page, click `Save`.
7. Confirm you return to `/my-profile`.
8. From `/my-profile`, click another suggested section to continue profile completion.

_Assert_

- Avatar dropdown contains `Profile` and routes to `/my-profile`.
- `Improve your profile` reflects completion state.
- Suggested links navigate to the correct edit routes.
- Returning from edits restores candidate workspace context.
- After saving one section, candidate can immediately continue to the next section from the same workspace.

## Result

Candidate has a clear, clickable workspace for iterative profile completion.
