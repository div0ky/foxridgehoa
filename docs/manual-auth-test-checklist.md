# Admin sign-in checks

Use a disposable deployment and test accounts prepared using [the setup guide](./admin-auth-setup.md). Run `bun run test` for the permission and session tests.

1. Open `/admin/account?source=test` in a private window. Confirm the sign-in page retains the full return path. An external redirect must stay on the site.
2. Enter a wrong password and check the credential error. A network failure should instead indicate temporary unavailability.
3. Sign in with a provisioned account. Confirm the expected email, display name, operator role and return path. Reload the dashboard and check that the session persists.
4. Verify the session cookies are HttpOnly and Secure on HTTPS. Ensure no refresh token is present in the sign-in response body or browser storage. Check that a cross-origin POST is rejected.
5. Save a display name and verify it on the updates composer. Confirm a management or homeowner account cannot invite, publish or perform board-only actions.
6. Sign in from a separate browser. Change the password in the first browser. Only that session should remain active. Confirm the old password fails and the new password works.
7. Sign out. Open a protected page in each tab and confirm it requires sign-in. Public pages should still load anonymously without a session request.
8. For a migration rehearsal, verify the original password, profile ID, role, name, email and past post author key on each disposable account. Confirm the invitation-only policy still holds.
