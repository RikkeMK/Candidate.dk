# Candidate task flow: Manage prompts and attachments

## Goal

A candidate can maintain personal Q&A content and downloadable files.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Candidate is signed in and on `/my-profile`.

_Act_

1. In `Get to know me even better!` card:
2. Click top-right pencil icon (`Edit prompts`), or if empty, click `Answer more get to know me questions`.
3. In prompts modal (`/my-profile/edit-get-to-know-me`), fill/update answers and click `Save`.
4. Back on profile, in `Attachments` card click top-right pencil icon (`Edit attachments`).
5. In `Edit attachments` modal (`/my-profile/edit-attachments`):
6. Upload file and title, then click `Upload`.
7. Click an existing attachment `Edit` action, update title, click `Save`.
8. Click an existing attachment `Delete` action and confirm.
9. After prompt `Save`, confirm you return to `/my-profile` and see updated prompt content.
10. In attachments modal, confirm upload/edit/delete updates are visible immediately in the list.
11. Click `Close` and confirm attachment updates are visible on `/my-profile`.

_Assert_

- Prompts and attachments are editable from visible card controls.
- Prompt answers persist and render in profile card.
- Attachment upload/rename/delete persists and updates list.
- Returning/closing keeps candidate in profile workspace.
- Candidate can continue editing attachments in-place after each action without leaving the modal.

_Known issue_

- Attachment `Delete` currently executes immediately on click in `/my-profile/edit-attachments`; no confirmation dialog appears even though the intended flow includes a confirm step.

## Result

Candidate can maintain narrative and document profile content through card-level actions.
