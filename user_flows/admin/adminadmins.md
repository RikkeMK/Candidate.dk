# Admin dashboard flow

## Goal

When a logged in admin visits the admin dashboard, they should see all data displayed

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Make sure a user with the role admin exists

_Act_

- Log in as the admin user
- Navigate to /admin/admins

_Assert_

- The admin admin overview, should contain a table with table rows, for each user with the role "admin".

## Result

The flow is implemented and the expected behaviour is there
