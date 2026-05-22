import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { checkRepositoryAccess } from '#/lib/github/client'

const repoAccessSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
})

export const verifyRepositoryAccess = createServerFn({ method: 'POST' })
  .inputValidator(repoAccessSchema)
  .handler(async ({ data }) => {
    const { requireGitHubPat } = await import('#/lib/token/keychain.server')
    const token = await requireGitHubPat()

    return checkRepositoryAccess(token, data)
  })
