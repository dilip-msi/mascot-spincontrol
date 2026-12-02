/**
 * Which posts appear under "Continue reading" on a blog post, as on the live
 * theme. With the blog's posts newest first, for the current post it shows:
 *   1. the next older post,
 *   2. the newest post that isn't the current post or one of its neighbours,
 *   3. the next newer post,
 * skipping neighbours that don't exist. So the newest post shows 2 posts and
 * a post in the middle shows 3.
 */
export function pickContinueReading(slugsNewestFirst: readonly string[], current: string): string[] {
  const index = slugsNewestFirst.indexOf(current);
  if (index === -1) return slugsNewestFirst.slice(0, 3);
  const older = slugsNewestFirst[index + 1];
  const newer = index > 0 ? slugsNewestFirst[index - 1] : undefined;
  const taken = new Set([current, older, newer]);
  const other = slugsNewestFirst.find((slug) => !taken.has(slug));
  return [older, other, newer].filter((slug): slug is string => Boolean(slug));
}
