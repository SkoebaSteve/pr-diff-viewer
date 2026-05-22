import { useCallback, useEffect, useState } from 'react'
import { PullRequestListItem } from '#/components/PullRequestListItem'
import {
  dismissRecentPullRequest,
  readRecentPullRequests,
  recentPullRequestKey,
  type RecentPullRequest,
} from '#/lib/recent-prs'

function formatVisitedAt(visitedAt: number): string {
  const date = new Date(visitedAt)
  if (Number.isNaN(date.getTime())) {
    return 'opened recently'
  }

  return `opened ${date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })}`
}

export function RecentPrSection() {
  const [recentPullRequests, setRecentPullRequests] = useState<
    RecentPullRequest[]
  >([])

  const refresh = useCallback(() => {
    setRecentPullRequests(readRecentPullRequests())
  }, [])

  useEffect(() => {
    refresh()

    function handleStorage(event: StorageEvent) {
      if (event.key === 'pr-diff-viewer:recent-prs:v1') {
        refresh()
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [refresh])

  function handleDismiss(key: string) {
    dismissRecentPullRequest(key)
    refresh()
  }

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-sm font-medium text-zinc-200">Recently opened</h2>
        <p className="text-xs text-zinc-500">
          Pull requests you opened in this app. Dismiss to remove from the list.
        </p>
      </div>

      {recentPullRequests.length === 0 ? (
        <p className="rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-500">
          No recently opened pull requests yet.
        </p>
      ) : null}

      {recentPullRequests.length > 0 ? (
        <ul className="space-y-2">
          {recentPullRequests.map((pullRequest) => {
            const key = recentPullRequestKey(pullRequest)

            return (
              <PullRequestListItem
                key={key}
                owner={pullRequest.owner}
                repo={pullRequest.repo}
                number={pullRequest.number}
                title={pullRequest.title}
                authorLogin={pullRequest.authorLogin}
                meta={formatVisitedAt(pullRequest.visitedAt)}
                onDismiss={() => handleDismiss(key)}
              />
            )
          })}
        </ul>
      ) : null}
    </section>
  )
}
