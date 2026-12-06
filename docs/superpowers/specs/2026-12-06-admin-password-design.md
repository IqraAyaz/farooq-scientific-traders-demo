# Admin sign-in: back link, forgot password, change password

Approved by the owner on 2026-12-06 (short design, small change).

## Intent
The owner wants to leave the sign-in page for the public website, recover a forgotten password, and change the password
while signed in, without weakening security. Single owner account; public sign-up is disabled in Supabase.

## Goals
- "Back to website" link on every admin sign-in screen.
- Forgot password by email: always the same reply whether or not the email exists (no account enumeration).
- Reset link opens `/admin` on a "Choose a new password" screen; expired or used links show a clear message and a way to ask again.
- Change password in the panel (`/admin/account`): current password, new password twice; other devices are signed out afterwards.
- New passwords: at least 12 characters, entered twice, never logged or stored by the app.

## Non-goals / anti-goals
- No new auth provider, no magic links, no custom email service, no MFA in this change.
- Must not let a non-admin account into the panel: the existing `admins` table check stays the gate.
- Must not reveal whether an email address has an account.

## Approaches considered
1. Supabase built-in recovery email + `updateUser` (chosen): official flow, no new service, server enforces its own limits.
2. Custom email code via an Edge Function: more code and a new service for one user. Rejected.
3. Owner resets via the Supabase dashboard only: no self-service. Rejected (it is the owner's request).

## Decisions (builder's calls)
- Recovery is detected at module load in `src/lib/supabase.js` (URL hash `type=recovery`, or `error_code`), because the admin chunk loads lazily and can miss the `PASSWORD_RECOVERY` event.
- Change-password re-checks the current password with `signInWithPassword` before `updateUser`, then `signOut({ scope: 'others' })`. Supabase's own "Require current password" setting is recommended too, as the server-side enforcement.
- Account link: sidebar footer (desktop) and an icon button in the phone top bar (the bottom tab bar has exactly five slots).
- Redirect target of the reset email: `<origin>/admin`.

## Owner's one-time setup in Supabase (cannot be done from code)
- Authentication > URL Configuration: add the live site, the preview and `/admin` addresses as redirect URLs.
- Authentication > Sign In / Providers > Email: minimum password length 12, and "Require current password when changing password".
- The free built-in email sender is limited to a few emails per hour: enough for one owner.

## Testing
Playwright with Supabase's auth replies mocked: no email is sent and no real password changes. Real reset and change
are confirmed once, by the owner, in Stage 3.
