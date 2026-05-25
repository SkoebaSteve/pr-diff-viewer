import { createServerFn } from '@tanstack/react-start'
import { fetchAuthorizedRepositories } from '#/lib/github/fetch-authorized-repos'

export const listAuthorizedRepositories = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { requireGitHubPat } = await import('#/lib/token/keychain.server')
    const token = await requireGitHubPat()

    return fetchAuthorizedRepositories(token)
  },
)
