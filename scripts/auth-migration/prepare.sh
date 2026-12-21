#!/bin/sh
# Build a disposable backend directory. Never modifies the checkout or deploys.
set -eu
cd "$(dirname "$0")/../.."
stage=$(mktemp -d "${TMPDIR:-/tmp}/foxridge-auth.XXXXXXXX")
cp -R convex shared package.json convex.json "$stage/"
ln -s "$PWD/node_modules" "$stage/node_modules"
cp -R scripts/auth-migration/password scripts/auth-migration/migrateOperators.ts "$stage/convex/"
cd "$stage"
# Accept pre-migration records for this deployment only. Disable sign-in while
# transferring credentials so an old session cannot race a password change.
cat > convex/convex.config.ts <<'CONFIG'
import authUsername from '@convex-dev/auth/components/username/convex.config'
import auth from '@convex-dev/auth/convex.config'
import betterAuth from '@convex-dev/better-auth/convex.config'
import { defineApp } from 'convex/server'
import authPassword from './password/convex.config'

const app = defineApp()
app.use(betterAuth)
app.use(auth)
app.use(authUsername)
app.use(authPassword)
export default app
CONFIG
rm convex/auth.ts convex/operators.ts convex/operatorProvisioning.ts convex/bootstrapFirst.ts convex/admin/bootstrap.ts
sed '/operatorProfiles: defineTable(/,/^  })/s/: v.string(),/: v.optional(v.string()),/' convex/schema.ts > schema.tmp
mv schema.tmp convex/schema.ts
printf '%s\n' "$stage"
