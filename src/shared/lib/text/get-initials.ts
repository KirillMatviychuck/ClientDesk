/** Up to two initials for an avatar, e.g. "Ann Lee" → "AL". */
export function getInitials(name: string): string {
  // Words without a letter or digit (e.g. "&") are skipped.
  const words = name.split(/[\s@._-]+/).filter((word) => /[\p{L}\p{N}]/u.test(word))
  const initials = words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
  return initials || '?'
}
