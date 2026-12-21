import { mutationGeneric } from 'convex/server'
import { v } from 'convex/values'
import { encodePHC } from 'password-hash-wasm/scrypt-encode'

// Called only across a component boundary by the one-time internal mutation.
// Better Auth 1.6 uses the hex salt string itself as UTF-8 and a hex-encoded key.
export const importCredential = mutationGeneric({
  args: { credential: v.string(), userId: v.string() },
  handler: async (ctx, { credential, userId }) => {
    if (!/^[0-9a-f]{32}:[0-9a-f]{128}$/.test(credential))
      throw new Error('Unsupported legacy credential format.')
    const salt = credential.slice(0, 32)
    const key = credential.slice(33)
    const passwordHashPHC = await encodePHC({
      hash: Uint8Array.from(key.match(/../g)!, pair => Number.parseInt(pair, 16)),
      ln: 14,
      p: 1,
      r: 16,
      salt: new TextEncoder().encode(salt)
    })
    const existing = await ctx.db.query('passwords')
      .withIndex('by_userId', q => q.eq('userId', userId)).unique()
    if (existing) {
      if (existing.passwordHashPHC !== passwordHashPHC)
        throw new Error('Refusing to replace a credential.')
      return
    }
    await ctx.db.insert('passwords', { passwordHashPHC, userId })
  }
})
