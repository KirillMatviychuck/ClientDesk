/** Up to two initials for an avatar, e.g. "Ann Lee" → "AL". */
export function getInitials(name: string): string {
  const words = name.split(/[\s@._-]+/).filter(Boolean)
  const initials = words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
  return initials || '?'
}
