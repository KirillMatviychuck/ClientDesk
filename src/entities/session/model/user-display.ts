import type { User } from '@supabase/supabase-js'

/**
 * Name to show for the signed-in user: the name given at sign-up, else the
 * email. Demo users are anonymous and have neither.
 */
export function getUserDisplayName(user: User): string {
  const metadata: Record<string, unknown> = user.user_metadata
  const fullName = metadata.full_name
  if (typeof fullName === 'string' && fullName.trim()) return fullName.trim()
  if (user.email) return user.email
  return user.is_anonymous ? 'Demo user' : 'User'
}
