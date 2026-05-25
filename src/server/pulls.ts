import { createServerFn } from '@tanstack/react-start'
import { fetchAuthoredPullRequests } from '#/lib/github/fetch-authored-pull-requests'

export const listMyOpenPullRequests = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { requireGitHubPat } = await import('#/lib/token/keychain.server')
    const token = await requireGitHubPat()

    return fetchAuthoredPullRequests(token)
  },
)
