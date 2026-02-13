# Candidate task flow: Use candidate coach chat

## Goal

A candidate can use the built-in coach chat to get profile guidance while editing.

## Step-by-step actions (loosely following AAA-pattern for easy testing)

_Arrange_ (prerequisite if any)

- Candidate is signed in and on `/my-profile`.

_Act_

1. Click the floating chat launcher (round icon at bottom-right).
2. In intro view, click `Chat with Coach`.
3. Type a prompt in the chat input and click the send icon.
4. Observe streaming response in chat history.
5. To change settings, click `Settings` in the intro bottom nav.
6. In settings view, use `Chatbot Language` dropdown.
7. Use `Color Theme` dropdown.
8. Return to chat and send a follow-up prompt.
9. Click `X` in chat header to close chat panel.
10. Reopen chat from floating launcher and verify selected theme/language are still applied.
11. Continue conversation by sending another prompt.

_Assert_

- Chat panel opens from floating launcher.
- Coach responses stream from `/candidate/my-profile.stream`.
- Language/theme changes apply and persist across view toggles.
- Chat remains usable while candidate continues profile edits.
- After closing and reopening chat, candidate can continue with preserved settings.

## Result

Candidate receives interactive coaching directly inside profile workspace.
