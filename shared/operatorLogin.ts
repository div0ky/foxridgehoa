// Invitation email is the login name. Convex usernames allow 100 code points,
// while the invitation form accepts addresses up to 254 characters.
export async function operatorLogin(email: string) {
  const normalized = email.trim().toLowerCase().normalize('NFC')
  if (normalized.length <= 100)
    return normalized

  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalized))
  // A digest contains no @, so it cannot collide with a shorter email address.
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}
