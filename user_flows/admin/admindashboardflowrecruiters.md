# Admin dashboard flow

## Goal

When a logged in admin visits the admin dashboard, they should see all data displayed

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Make sure a user with the role admin exists

_Act_

- Log in as the admin user
- Navigate to /admin and open recruiters
- Adjust the date in the date picker

_Assert_

- The admin dashboard should be loaded and contain a stable attribute 'data-slot=card'. We have to make sure that the data slot contains a number above 0.
- The data chart should update based on the current date or whenever the user changes the date value in the date picker.

## Result

The flow is implemented and the expected behaviour is there
