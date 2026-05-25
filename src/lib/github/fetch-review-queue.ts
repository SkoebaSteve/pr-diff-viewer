import type { PullRequestListEntry } from '#/lib/github/types'
import { searchPullRequests } from '#/lib/github/search'

export { parseRepositoryUrl } from '#/lib/github/search'

export async function fetchReviewQueuePullRequests(
  token: string,
): Promise<{ totalCount: number; items: PullRequestListEntry[] }> {
  return searchPullRequests(token, 'is:pr is:open review-requested:@me')
}
