# Candidate task flow: Manage media assets

## Goal

A candidate can update avatar, cover image, and personal video from profile UI.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Candidate is signed in and on `/my-profile`.

_Act_

1. In `Personal details` card, hover the avatar and click the small pencil/edit control.
2. In `Profile picture` modal (`/my-profile/edit-avatarimage`):
3. If uploading, choose a file and click `Upload profile picture` (or `Update profile picture` if one already exists).
4. If removing, click `Remove profile picture`.
5. Confirm you return to `/my-profile`.
6. On `/my-profile`, click the camera button centered on the cover image.
7. In `Cover image` modal (`/my-profile/edit-coverimage`):
8. If uploading, choose a file and click `Upload cover image` (or `Update cover image` if one already exists).
9. If removing, click `Remove cover`.
10. Confirm you return to `/my-profile`.
11. In `Personal video` section, click `Add your video` (if empty) or top-right pencil icon (if video exists).
12. In `Personal video` modal (`/my-profile/edit-video`):
13. If uploading, choose a file and click `Upload video`.
14. If removing, click `Remove video`.
15. Confirm you return to `/my-profile`.
16. Confirm avatar, cover image, and video sections display the latest saved media state.
17. Reopen each media modal from its profile control and verify current state is preloaded.

_Assert_

- Each media modal is reachable via visible controls on `/my-profile`.
- Avatar and cover updates persist on user profile.
- Video updates persist on candidate profile.
- Remove actions clear media references and reflect in UI.
- Candidate can continue media management immediately after each action with persisted state.

## Result

Candidate can maintain all media assets via explicit in-context clicks.
