# Candidate task flow: Edit skills, programs, and competences

## Goal

A candidate can maintain ability data used in profile presentation and matching.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Candidate is signed in and on `/my-profile`.

_Act_

1. In `Improve your profile`, click the `Skills` or `Tools & Programs` suggested link.
2. If `Abilities` card is visible with data, you can alternatively click its top-right pencil icon.
3. In the `Edit your skills, tools and personal competences` modal (`/my-profile/edit-skills`), select/unselect:
4. Skills.
5. Tools/programs.
6. Personal competences.
7. Click `Save`.
8. Confirm you return to `/my-profile`.
9. Verify `Abilities` section reflects updated badges.
10. Reopen skills edit and confirm previous selections are preselected.

_Assert_

- Modal is reachable from visible profile entry points without manual URL typing.
- Selected values persist on candidate profile.
- Save returns candidate to `/my-profile`.
- Updated badges appear in profile sections.
- After save, candidate can continue editing from the same entry points with persisted defaults.

## Result

Candidate can update and maintain full ability set via explicit click path.
