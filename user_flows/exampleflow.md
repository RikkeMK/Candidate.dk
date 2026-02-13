# Example user flow

## Goal

When a not logged in visitor visits the front page, they should see the hero blog on the front page

## Step-by-step actions (lossely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Make sure that no user is logged in (log-out, clear session cookies if necessary for local test)

_Act_

- Load the frontpage

_Excpect_

- The hero component should be loaded and have a div with class=class="relative flex min-h-[600px] items-center justify-center"

## Result

The flow is is implemented and the excpected behaviour is there
