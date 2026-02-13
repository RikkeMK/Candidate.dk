# Candidate task flow: Manage projects

## Goal

A candidate can create and maintain featured project entries from profile workspace.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Candidate is signed in and on `/my-profile`.

_Act_

1. In `Featured projects`, click the `Add new project` card (plus icon).
2. In `Create a project` modal (`/my-profile/add-project`), fill title, image, description, and link.
3. Click `Create`.
4. Back in projects carousel, click an existing project card (pen overlay on hover).
5. In `Edit project` modal (`/my-profile/edit-project/:slug`), update details.
6. Click `Save changes`.
7. After `Create project`, confirm you are taken to public profile view (`/candidates/:id`).
8. Click `Edit profile` to return to `/my-profile`.
9. Confirm the new project card appears in `Featured projects`.
10. After `Save changes`, confirm you return to `/my-profile` and see updated project data.

_Assert_

- Add/edit project modals are reachable from visible project cards.
- New projects are appended and existing projects are updated correctly.
- After save, profile reflects updated project cards.
- Candidate can continue project management immediately after each save/create action.

## Result

Project portfolio maintenance is available via explicit project card interactions.
