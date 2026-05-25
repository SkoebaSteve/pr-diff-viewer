import { createServerFn } from '@tanstack/react-start'
import { searchPullRequests } from '#/lib/github/search'

export const getTabCounts = createServerFn({ method: 'GET' }).handler(async () => {
  const { requireGitHubPat } = await import('#/lib/token/keychain.server')
  const { getTokenStatus } = await import('#/server/token')

  const tokenStatus = await getTokenStatus()
  if (!tokenStatus.configured) {
    return { myPrs: null, reviews: null }
  }

  const token = await requireGitHubPat()

  const [authored, reviewQueue] = await Promise.all([
    searchPullRequests(token, 'is:pr is:open author:@me', 1),
    searchPullRequests(token, 'is:pr is:open review-requested:@me', 1),
  ])

  return {
    myPrs: authored.totalCount,
    reviews: reviewQueue.totalCount,
  }
})
