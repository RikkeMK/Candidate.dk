# User Flow – Bookmark and Un-bookmark Candidates (Recruiter)

## Goal

When a logged-in recruiter visits the front page, they should be able to bookmark and un-bookmark candidates from the list and receive confirmation messages.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

### Bookmark candidate from list

**Arrange**

- Log in as a recruiter.
- Make sure candidates are visible on the front page.
- Ensure at least one candidate is not bookmarked.

**Act**

- Click the bookmark icon on a candidate card.

**Assert**

- The bookmark icon changes to active state.
- A confirmation toast appears (e.g., “Added [Candidate Name] to bookmarks!”).
- The candidate is added to the bookmarked candidates list.

---

### Remove bookmark (from profile or list)

**Arrange**

- Recruiter is logged in.
- At least one candidate is bookmarked.

**Act**

- Click the active bookmark icon.
- Confirm removal in the modal.

**Assert**

- A confirmation modal is shown before removal.
- After confirming, a success toast appears (e.g., “Removed [Candidate Name] from bookmarks!”).
- The candidate is removed from the bookmarked list.
- The bookmark icon returns to inactive state.

---

## Result

The recruiter can bookmark and un-bookmark candidates from both the front page and profile, with proper confirmation and feedback messages.
