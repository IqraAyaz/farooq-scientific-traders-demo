# Admin password flows Implementation Plan

> **For agentic workers:** use superpowers:executing-plans. Native execution was chosen by the owner ("yes, start").

**Goal:** back-to-website link, forgot password and change password for the admin sign-in.

**Architecture:** Supabase built-in recovery email and `updateUser`; screens added to the lazy `AdminApp` chunk; recovery detected at module load in `src/lib/supabase.js`.

**Tech Stack:** React 18, react-router-dom 7, @supabase/supabase-js 2, Playwright (mocked auth replies) for verification.

**Spec:** `docs/superpowers/specs/2026-12-06-admin-password-design.md`

## Global Constraints
- New password: at least 12 characters, typed twice, never logged.
- Forgot-password reply identical whether or not the email exists.
- The `admins` table check stays the only gate into the panel.
- Plain-language copy for a shop owner; 44px touch targets; existing `Field`, `Card`, `PageHeader`, `ErrorNote`, `btn` components.

## Review Focus
- Reset link opened before the lazy admin chunk mounts: recovery must still be detected (`startedInRecovery`).
- Expired or reused link (`error_code=otp_expired` in the URL hash): clear message, offer to ask again.
- A signed-in non-admin who follows a reset link must not reach the panel.
- Wrong current password on change: generic message, password unchanged.
- New password equals current, too short, or the two entries differ: blocked with a specific message.

---

### Task 1: Auth helpers
**Files:** Modify `src/lib/supabase.js`, `src/admin/api.js`
**Interfaces — Produces:**
- `supabase.js`: `export const recoveryLink: { active: boolean, error: string | null }` read once from `window.location.hash` at load (`type=recovery` → active; `error_code` → error text).
- `api.js`: `passwordProblem(pw: string, current?: string): string | null` (min 12; differs from current); `requestPasswordReset(email: string): Promise<void>` (redirectTo `${origin}/admin`; swallows "not found"-type errors so the reply is identical); `setNewPassword(pw: string): Promise<void>` (`updateUser`, then `signOut({scope:'others'})`); `changePassword(email, current, next): Promise<void>` (re-verify with `signInWithPassword`, then `setNewPassword`).
- [ ] Implement; verify by the Task 4 run.

### Task 2: Sign-in screens
**Files:** Modify `src/admin/AdminApp.jsx`
**Interfaces — Consumes:** Task 1. **Produces:** `Login` gains "← Back to website" and "Forgot password?"; new `ForgotPassword` and `ChoosePassword` screens; `AdminApp` shows `ChoosePassword` while recovering (event `PASSWORD_RECOVERY` or `recoveryLink.active`), and an expired-link notice from `recoveryLink.error`.
- [ ] Implement; verify by Task 4.

### Task 3: Account page
**Files:** Create `src/admin/Account.jsx`; Modify `src/admin/AdminApp.jsx` (route `account`, sidebar + phone top-bar link, `adminPreview` shows "not available in preview").
- [ ] Implement; verify by Task 4.

### Task 4: Verify with mocked Supabase auth
**Files:** scratchpad Playwright script (not shipped).
- [ ] Assertions: back link goes to `/`; forgot form posts to `/auth/v1/recover` with the email and shows the same message for any email; recovery hash opens "Choose a new password"; mismatch/short/equal-to-current blocked; success sends `PUT /auth/v1/user` and `POST /auth/v1/logout?scope=others`; expired link shows the notice; wrong current password changes nothing; layout has no horizontal scroll at 320/375/768/1440.
- [ ] `npx vite build` succeeds; commit; push; Stage 3 on the preview.
