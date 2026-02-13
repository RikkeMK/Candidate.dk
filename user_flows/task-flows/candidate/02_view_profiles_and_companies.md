# Candidate task flow: View profiles and companies

## Goal

A candidate can inspect candidate profiles and discover company/recruiter profiles.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Candidate is signed in.
- At least one visible candidate and one visible recruiter profile exist.

_Act_

1. From `/`, click any candidate card to open `/candidates/:id`.
2. On candidate profile, review visible sections and similar profile links.
3. In top navigation, click `Companies`.
4. On `/companies`, fill optional filters:
5. Type in `Search (Name, City, etc.)`.
6. Choose `Work location` from dropdown.
7. Enter `Postal code`.
8. Choose `Sorting`.
9. Click `Apply Filters`.
10. Click any company card row to open `/recruiter/:id`.
11. On company profile, click `Companies` in top navigation to return to `/companies`.
12. Confirm applied filters are still active, then click another company card to continue browsing.

_Assert_

- Candidate profile opens from feed click-through.
- Company list reflects submitted filters.
- Company card click navigates to recruiter profile.
- Non-visible recruiter profiles are not accessible to non-owners.
- After opening a company profile, candidate can return to filtered list and continue exploration.

## Result

Candidate can move between candidate and company discovery surfaces using explicit UI entry points.
