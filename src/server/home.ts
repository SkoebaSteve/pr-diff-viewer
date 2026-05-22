import { createServerFn } from '@tanstack/react-start'
import { fetchReviewQueuePullRequests } from '#/lib/github/fetch-review-queue'

export const listReviewQueuePullRequests = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { requireGitHubPat } = await import('#/lib/token/keychain.server')
    const token = await requireGitHubPat()

    return fetchReviewQueuePullRequests(token)
  },
)
