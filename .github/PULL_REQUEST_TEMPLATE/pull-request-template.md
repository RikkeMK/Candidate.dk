## PR checklists

Congrats on making a PR! 🎉
Before marking your PR as ready for review, there are a few steps we need to take

- [ ] Start of by making this a **Draft Pull-request**.

When the PR is marked as a draft, a series of automatic checks will run on your code.

### 1. check: Static checks

The first checks to run are static checks of the code. If they find any problems, the rest of the pipeline will fail, and you will need to fix the code again.

- [ ] There are no problems in the static checks

### 2. check: Test-suite

After the static checks run, the test-suite will run

- [ ] All tests pass

OR

- [ ] Some tests fail, on purpose

If some tests fail on purpose for your code (e.g. you are changing some code but not the test suite right now), please specify which tests in which files fail, and why below:

### 3: Copilot review

Copilot will now review your code. It can be quite detail oriented, so if it makes som comments that are not applicable to your code, please just close the comment with an 'n/a'.

- [ ] Copilot has reviewed my code and I have implemented all its comments/specified why they are not necessary/marked them as n/a.

## Time to go-live!

When all the previous checks have been completed, you can now mark your PR as ready for review, and no longer a draft PR

- [ ] Mark the PR as ready for review

### 4: Students review.

Now it is time to get one of your fellow students to review it!
Who you pick decides on the context of the issue: Are you doing a sprint in a group then it might be best to pick someone from the group. Otherwise, pick your coding-buddy to review your code

- [ ] The code has been reviewed by another student, and all comments/suggestions have been resolved

### 5: Señor devs 🥸

Now it is time for the seniors to be involved! If not already put on as a reviewer, put MAGL or DOB on the PR, ping them to let them know the PR is ready for them, and wait for their final comments.

- [ ] The code has been reviewed by DOB/MAGL, and all comments/suggestions have been resolved.

When this is done the PR is ready to be merged!
