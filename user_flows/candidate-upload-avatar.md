# Candidate: Upload avatar to profile

## Goal

When the user is logged in, and view the "my-profile" route. The user should be able to upload and change the avatar image.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Make sure to be logged in
- The user should view the `/my-profile` route

_Act_

**Option 1**

- Click directly on to avatar circle, it should show a pen icon on hover.
- A modal should now show up.
- Now click the choose file button
- A native select file window should show up.
- Select an image.
- A preview should show in the avatar circle.
- Click upload profile picture.
- A loading indication should show.
- The modal closes, and and update the avatar on the page.

**Option 2 (Nice To Have - Does not work)**

- Click directly on to avatar circle, it should show a pen icon on hover.
- A modal should now show up.
- Now drag and drop a file into the modal
- A preview should show in the avatar circle.
- Click upload profile picture.
- A loading indication should show.
- The modal closes, and and update the avatar on the page.

_Assert_

- When the image is uploaded, the image should appear on the "my-profile" with `data-slot="avatar-image"` should have a `img[src]` and an `img[alt]` tag

## Result

The avatar image is uploaded, and updated on the profile page
