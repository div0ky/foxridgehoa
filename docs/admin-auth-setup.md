# Admin sign-in with Convex Auth v2

Fox Ridge uses [Convex Auth](https://docs.convex.dev/auth/convex-auth) and Nuxt. The [username and password method](https://docs.convex.dev/auth/convex-auth/methods/username-password) uses each invitation email as the login name. The shared `operatorLogin` helper also supports addresses longer than the component's username limit. Public sign-up is disabled.

## Configuration

| Variable | Set on | Purpose |
| --- | --- | --- |
| `NUXT_PUBLIC_CONVEX_URL` | Nuxt | Convex cloud URL for browser subscriptions and the Nuxt session routes |
| `NUXT_PUBLIC_CONVEX_SITE_URL` | Nuxt | Convex HTTP origin for the data module |
| `SITE_URL` | Nuxt and Convex | Public site origin for metadata and invitation links |
| `OPERATOR_BOOTSTRAP_SECRET` | Convex | One-time setup of the first board account |
| `RESEND_API_KEY`, `RESEND_FROM` | Convex | Invitation and board contact email delivery |
| `RESEND_TO` | Convex | Primary board contact recipient |

Use the same deployment for both Nuxt URLs. Set server variables with `bunx convex env set` and restart Nuxt after changing its environment. Convex signs sessions with its deployment key. Old Better Auth secrets and trusted-origin settings are unused.

The Nuxt server must handle POST requests under `/api/session/`. Serve production over HTTPS and preserve the browser's Host and Origin headers. The server keeps refresh tokens in HttpOnly cookies. The browser holds its access token in memory. Public pages render without a private session query on the server. The Nuxt data module's own auth option stays disabled so only one client manages the session.

## Accounts and roles

On an **empty deployment**, set a random `OPERATOR_BOOTSTRAP_SECRET` on Convex. Run the internal mutation `bootstrapFirst:bootstrapFirstOperator` in the Convex dashboard with `bootstrapSecret`, `email`, `password` and `name`. Use a unique password of 10–100 characters. Remove the bootstrap secret after setup. Both bootstrap entry points refuse to run once any operator exists.

Board members use `/admin/invite` to provision accounts. The site emails a temporary password and shows it once to the inviter for manual delivery if needed. Management and homeowner accounts have limited access. The homeowner invitation option remains gated by `isHomeownerInviteEnabled`.

Convex resolves the live session to an `operatorProfiles` ID. Each privileged operation checks the current role on the server. The optional legacy `authUserId` preserves historical post authorship only. Changing a password in `/admin/account` signs out other sessions.

## Recover an incompatible legacy password

Convex Auth accepts existing passwords of 8–100 Unicode code points without surrounding whitespace. Better Auth allowed up to 128 characters and leading or trailing spaces. Stored credentials cannot reveal which users need recovery. Confirm an authorized Convex administrator is available before cutover.

For a locked-out operator, the **Convex deployment administrator** must confirm the operator's identity through an established channel and verify the exact deployment. Use the authenticated dashboard's component functions or the equivalent `convex run --component` commands. Never add a public reset endpoint, paste credentials into chat, or log a password in shell history.

1. Match the operator's email and role in `operatorProfiles`. Confirm the profile's **_id** matches the `authUsername` component's `public:getUserIdByUsername` result for the normalized login. Stop on any mismatch. The legacy author key is not the login ID.
2. In `authPassword`, run `public:_internal_dangerous_setPassword` with that profile ID as `userId`, `minimumLength` of 10 and a new unique random temporary `password`. Check that the result reports success.
3. In `auth`, run `public:listSessions` with the same `userId`. Revoke any returned sessions with `public:revokeSessions` using their `sessionIds`. Verify the list is empty.
4. Deliver the temporary credential privately to the verified operator. Have them sign in and change it immediately in Account. Confirm the prior profile and role remain intact. Never re-run the migration to reset a password.

## One-time cutover from Better Auth

Skip this section on new or already migrated deployments. Test on an isolated deployment first. The importer targets the Better Auth 1.6 credential format and Convex Auth 2.1 password table. Keep the locked dependencies during the migration. Only the staging backend mounts the legacy component and importer. No credentials need to leave Convex.

1. Verify the target, the number of operators, their unique links to password accounts and the availability of a recovery snapshot. Save the old backend revision. Pause other deploys. The staging backend briefly disables sign-in, password changes and invitations.
2. Run `bun install --frozen-lockfile` and `stage=$(./scripts/auth-migration/prepare.sh)` from the checkout. This produces a disposable backend directory. Use the same explicit deployment target for both backend pushes and the mutation. A bare `convex deploy` can target production.
3. Deploy the staging directory. Run the internal mutation `migrateOperators:migrate` there with `expectedCount` equal to the verified operator count. It migrates up to 100 profiles in one transaction, preserving IDs and roles. A count mismatch, missing account, duplicate login, unsupported credential or conflicting password aborts the transaction. Investigate any error before continuing.
4. Verify the migrated count. Deploy the normal checkout to the same Convex deployment. This replaces the import component with the official password component at the same path and unmounts Better Auth. Release the matching Nuxt build. Existing sessions must sign in again.
5. Follow the [auth checklist](./manual-auth-test-checklist.md). Check the live account and credential counts. Keep the old component data private and unmounted until rollback is ruled out.

Before the import commits, the old backend can be redeployed directly. After import, the profiles contain additional fields. Restoring the old schema requires restoring compatible profile records as well. Never restore stale credentials over a subsequent password change. Prefer fixing forward once users have signed in.
