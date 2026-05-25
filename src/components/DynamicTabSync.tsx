import { useEffect } from 'react'
import { useMatches, useRouterState } from '@tanstack/react-router'
import { upsertTab } from '#/lib/tabs'
import type { PullRequestReviewPayload } from '#/lib/github/types'

export function DynamicTabSync() {
  const matches = useMatches()
  const routerState = useRouterState()

  useEffect(() => {
    for (const match of matches) {
      const routeId = match.routeId

      if (routeId === '/repos/$owner/$repo') {
        const { owner, repo } = match.params as { owner: string; repo: string }
        upsertTab({ kind: 'repo', owner, repo })
        return
      }

      if (routeId === '/$owner/$repo/pull/$number') {
        const { owner, repo, number } = match.params as {
          owner: string
          repo: string
          number: string
        }

        const loaderData = match.loaderData as PullRequestReviewPayload | undefined
        const title =
          loaderData?.metadata?.title ??
          `PR #${number}`

        upsertTab({
          kind: 'pr',
          owner,
          repo,
          number: Number(number),
          title,
        })
        return
      }
    }
  }, [matches, routerState.location.pathname])

  return null
}
