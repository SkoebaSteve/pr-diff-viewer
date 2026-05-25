import type { PullRequestListEntry } from '#/lib/github/types'
import { PullRequestListItem } from '#/components/PullRequestListItem'

interface AuthoredPrSectionProps {
  pullRequests: PullRequestListEntry[]
  errorMessage: string | null
  title?: string
  description?: string
  limit?: number
}

function formatUpdatedAt(updatedAt: string): string {
  const date = new Date(updatedAt)
  if (Number.isNaN(date.getTime())) {
    return 'updated recently'
  }

  return `updated ${date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })}`
}

export function AuthoredPrSection({
  pullRequests,
  errorMessage,
  title = 'My open pull requests',
  description = 'Open pull requests you authored on GitHub.',
  limit,
}: AuthoredPrSectionProps) {
  const visible = limit != null ? pullRequests.slice(0, limit) : pullRequests

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-sm font-medium text-zinc-200">{title}</h2>
        <p className="text-xs text-zinc-500">{description}</p>
      </div>

      {errorMessage ? (
        <p className="rounded-lg border border-rose-900/50 bg-rose-950/30 px-3 py-2 text-sm text-rose-300">
          {errorMessage}
        </p>
      ) : null}

      {!errorMessage && pullRequests.length === 0 ? (
        <p className="rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-500">
          You have no open pull requests.
        </p>
      ) : null}

      {visible.length > 0 ? (
        <ul className="space-y-2">
          {visible.map((pullRequest) => (
            <PullRequestListItem
              key={`${pullRequest.owner}/${pullRequest.repo}#${pullRequest.number}`}
              owner={pullRequest.owner}
              repo={pullRequest.repo}
              number={pullRequest.number}
              title={pullRequest.title}
              authorLogin={pullRequest.authorLogin}
              meta={formatUpdatedAt(pullRequest.updatedAt)}
            />
          ))}
        </ul>
      ) : null}
    </section>
  )
}
