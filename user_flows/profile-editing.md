# Example user flow

## Goal

When a user is logged in as candidate, they should be able to edit and save generel details on profile

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Make sure the user is logged in as candidate, and you are on the /my-profile endpoint

_Act_

- Navigate to /my-profile and click the edit icon link on any of the <div data-slot="card"></div>, to navigate to /edit-x
- Fill out the details and hit "Save"

The flow for each of the data-card details on your profile works mostly the same, so this user-flow affects all details updating on the profile

Details in this user-flow: - About user information - Abilities - Internship period and jobtype - Introduction and looking for - Experience timeline - Projects - Answer questions

_Assert_

- The new details should be added to the data card component, and you should be able to see the new details data shown on <div data-slot="card-content"></div>

## Result

The flow is implemented and the expected behaviour works on all the different details updating functionality
