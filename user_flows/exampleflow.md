# Example user flow

## Goal

When a not logged in visitor visits the front page, they should see the hero blog on the front page

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Make sure that no user is logged in (log-out, clear session cookies if necessary for local test)

_Act_

- Load the front page

_Assert_

- The hero component should be loaded and have a main container `<div>` that can be selected via a stable attribute such as `data-testid="hero-root"`, rather than relying on its Tailwind `class` string.

## Result

The flow is is implemented and the excpected behaviour is there


## Goal

Add/edit profile avatar

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Make sure the user is logged in as recruiter

_Act_

- Navigate to profile page
- Click the edit button that appears over the "avater" button
- Paste URL
- Click "save image" button

_Assert_

- The image should now reflect the pasted URL on both the profile page and "mini" avatar icon in the top right corner.

## Result

The flow is implemented and the excpected behaviour is there

## Goal

Add/edit profile avatar

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Make sure the user is logged in as recruiter

_Act_

- Navigate to profile page
- Click the edit button that appears over the "avater" button
- Paste URL
- Click "save image" button

_Assert_

- The image should now reflect the pasted URL on both the profile page and "mini" avatar icon in the top right corner.

## Result

The flow is implemented and the excpected behaviour is there
