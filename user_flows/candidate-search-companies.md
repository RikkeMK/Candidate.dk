# Search/filter list of companies

## Goal

When logged in the candidate should be able to view and filter the list of companies

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Make sure to be logged in
- Make sure to be on the route `/companies`

_Act_

**Filter**

- Fill out the form input fields
- Click "Apply Filters"
- The URL params should update with data the inputs.
- The list of companies should update.

**Empty State**

- If you fill out the input fields with data that does not match any results.
- The list shows "0 result" text

_Assert_

- When you hit "Apply Filters" the companies section should update with the correct results.

## Result

The list of companies is updated.
