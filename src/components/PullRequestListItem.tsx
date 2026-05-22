import { Link } from '@tanstack/react-router'
import { pullRequestPath } from '#/lib/github/parse-pr-url'
import type { PullRequestCoordinates } from '#/lib/github/types'

interface PullRequestListItemProps {
  owner: string
  repo: string
  number: number
  title: string
  authorLogin: string
  meta?: string
  onDismiss?: () => void
}

export function PullRequestListItem({
  owner,
  repo,
  number,
  title,
  authorLogin,
  meta,
  onDismiss,
}: PullRequestListItemProps) {
  const coordinates: PullRequestCoordinates = { owner, repo, number }

  return (
    <li className="group flex items-start gap-2 rounded-lg border border-zinc-800/80 bg-zinc-900/40 px-3 py-2.5 transition hover:border-zinc-700 hover:bg-zinc-900/80">
      <Link
        to={pullRequestPath(coordinates)}
        className="min-w-0 flex-1 space-y-0.5"
      >
        <p className="truncate text-sm font-medium text-zinc-100">{title}</p>
        <p className="text-xs text-zinc-500">
          {owner}/{repo} #{number} · @{authorLogin}
          {meta ? ` · ${meta}` : null}
        </p>
      </Link>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded px-2 py-1 text-xs text-zinc-500 opacity-0 transition hover:bg-zinc-800 hover:text-zinc-300 group-hover:opacity-100 focus:opacity-100"
          aria-label={`Dismiss ${title} from recent`}
        >
          Dismiss
        </button>
      ) : null}
    </li>
  )
}
