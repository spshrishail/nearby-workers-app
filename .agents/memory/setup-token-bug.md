---
name: Setup Screen Token Bug
description: The setup screen must preserve the existing JWT token when calling login() after profile setup.
---

In `setup.tsx`, after `setupProfile` completes, the app calls `login(token, user)` to update the stored user in context and AsyncStorage. 

**The bug:** calling `login("", user)` sets the stored token to an empty string, meaning all subsequent authenticated API calls fail with 401 until the user re-logs in.

**The fix:** destructure `token` from `useAuth()` and call `login(token ?? "", updatedUser)`.

**Why:** The user already has a valid JWT from the OTP verify step. The setup step is just filling in profile data — it doesn't re-issue a token. The token must be carried forward.

**How to apply:** Any screen that calls `login()` after an intermediate setup step (not after OTP verify) must use the existing token from `useAuth().token`.
