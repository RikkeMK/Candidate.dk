# Candidate task flow: Manage timeline

## Goal

A candidate can add, edit, and delete timeline events from profile workspace.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Candidate is signed in and on `/my-profile`.

_Act_

1. In `Experience timeline`, click the top-right pencil icon (`Edit timeline`) or click `Add timeline event`.
2. In timeline modal (`/my-profile/edit-timeline`), click `+ Add a timeline event` in the left column.
3. Fill the event form fields (`type`, `title`, `place`, `description`, `start`, optional `end`).
4. If the event is ongoing, click the `Current position` checkbox (this hides `End date`).
5. Click `Create Event`.
6. To edit an event, click that event row in the left column, update fields, then click `Save Changes`.
7. To delete an event, open it, click `Delete Event`, then click `Delete` in the confirmation dialog.
8. After `Create Event` or `Save Changes`, verify you remain in `/my-profile/edit-timeline`.
9. Verify the saved event appears (or updates) in the left event list.
10. Click the same event again and confirm saved values are prefilled in the form.
11. Click `+ Add a timeline event` and start another entry without leaving the modal.
12. Close the modal and confirm timeline changes are visible on `/my-profile`.

_Assert_

- Timeline modal opens from timeline section controls.
- Add/edit/delete operations persist in timeline array.
- `Current position` on create/update stores event as ongoing (`end = null`).
- After save, candidate can continue managing timeline without leaving the modal.
- Saved data is immediately reusable (re-open same event with persisted values).
- Flow remains in `/my-profile/edit-timeline` while editing.
- Closing the modal returns candidate to `/my-profile`.

_Known issue_

- In create flow, `Current position` may not persist correctly as ongoing due to checkbox value handling in create action.

## Result

Timeline management is fully handled through visible timeline UI controls.
