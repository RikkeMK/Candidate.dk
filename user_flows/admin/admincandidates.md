# Admin dashboard flow

## Goal

When a logged in admin visits the admin dashboard, they should see all data displayed and be able to edit, filter, search, block and toggle visibillity of candidates.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Make sure a user with the role admin exists

_Act_

- Log in as the admin user
- Navigate to /admin/candidates
-

_Assert_

- The admin candiate overview, should contain a table with table rows, for each user with the role "candidate".
- Pagination should contain a <ul> with dataslots and the value "pagination-content", which is shown, if the number of candidates is more than 10.

## Result

The flow is implemented and the expected behaviour is there

Candidates list: (Database)
Search and filter list, reset filters
Pagination works correctly
Toggle visibility of profiles
Toggle blocked profile
Delete a profile
Gather checked emails
Gather all emails
