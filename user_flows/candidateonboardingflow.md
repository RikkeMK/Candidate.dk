# Candidate onboarding flow

## Goal

To create a candidate profile

## Step-by-step actions

_Arrange_ (prerequisite if any)

- Make sure no user is signed in (log out, clear session cookies if needed for local testing)

_Act_

1. Load front page.
2. Click on "Sign up" in top nav, or "Sign up and discover" in hero banner.
3. Click on "Candidate" button.
4. Fill in the fields and press the `Sign up` button. (Test data can only be used once - new test requires new account or deletion of old in the database)

   [example data]

   > First name: Sly [string]
   > Last name: Cooper [string]
   > Email: coopers@gmail.com [string]
   > Password: illgetyou1day [string]
   > Confirm password: illgetyou1day [string]

5. Fill in your test users email and password from previous step and press `Log in`.
6. Select an education from the dropdown [example: Multimedia Design]. The rest is optional information - fill in if needed for testing. Press the `Continue` button.

_Assert_

1. The hero component should be loaded and have a main container `<div>` that can be selected via a stable attribute such as `data-testid="hero-root"`, rather than relying on its Tailwind `class` string.
2. The button should take you to `/signup` route. The `Signup.tsx` component will render a header, subheader and two buttons: "Candidate" and "Recruiter".
3. A react `Form` component will render a form with 5 fields: `First name`, `Last name`, `Email`, `Password` and `Confirm password`. There will be a signup button and text button for signing in.
4. On button click, the page will redirect to `/signin` - you receive no toast-message or confirmation of successful signup. The `Signin.tsx` component renders a `Form` with "email" and "password" fields and a "log in" button.
5. On successful log in, the `CandidateInfo.tsx` component renders a header, subheader and a `Form` with a select and two input fields: `Education`, `Skills (up to 5)` and `Tools & Programs`. The two input fields have several `span` elements masquerading as buttons, funcitoning as quick select options.
   If selecting 5 skills, the remaining choices become greyed out. Tools and programs has no limit.
6. On continue, `/` route is rendered, with a logged in user and a modal prompting the user to add a personal video. The video is optional and the modal can be closed with either the `Close` or the `x` button, without uploading anything.

## Result

A candidate profile with minimum requirements fullfilled has been created.

Minimum requirements:
First and last name, email, password and education.
