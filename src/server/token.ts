import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { validateGitHubToken } from '#/lib/github/client'

export const getTokenStatus = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { hasGitHubPat } = await import('#/lib/token/keychain.server')
    const configured = await hasGitHubPat()
    return { configured }
  },
)

export const saveToken = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ token: z.string().min(1) }))
  .handler(async ({ data }) => {
    const { saveGitHubPat } = await import('#/lib/token/keychain.server')
    const { login } = await validateGitHubToken(data.token)
    await saveGitHubPat(data.token)

    return { login }
  })

export const clearToken = createServerFn({ method: 'POST' }).handler(
  async () => {
    const { deleteGitHubPat } = await import('#/lib/token/keychain.server')
    await deleteGitHubPat()
    return { cleared: true }
  },
)
