import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { fetchPullRequestReview } from '#/lib/github/client'

const pullRequestParamsSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  number: z.coerce.number().int().positive(),
})

export const fetchPullRequest = createServerFn({ method: 'GET' })
  .inputValidator(pullRequestParamsSchema)
  .handler(async ({ data }) => {
    const { requireGitHubPat } = await import('#/lib/token/keychain.server')
    const token = await requireGitHubPat()

    return fetchPullRequestReview(token, {
      owner: data.owner,
      repo: data.repo,
      number: data.number,
    })
  })
