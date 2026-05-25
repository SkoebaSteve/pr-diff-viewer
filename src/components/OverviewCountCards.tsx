import { Link } from '@tanstack/react-router'
import { GitPullRequest, ListChecks } from 'lucide-react'

interface OverviewCountCardsProps {
  myPrsCount: number | null
  reviewsCount: number | null
}

export function OverviewCountCards({
  myPrsCount,
  reviewsCount,
}: OverviewCountCardsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <CountCard
        to="/pulls"
        icon={GitPullRequest}
        label="Pull requests"
        count={myPrsCount}
        description="Your open pull requests"
      />
      <CountCard
        to="/reviews"
        icon={ListChecks}
        label="Reviews"
        count={reviewsCount}
        description="Awaiting your review"
      />
    </div>
  )
}

function CountCard({
  to,
  icon: Icon,
  label,
  count,
  description,
}: {
  to: string
  icon: typeof GitPullRequest
  label: string
  count: number | null
  description: string
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-4 rounded-lg border border-zinc-800 bg-zinc-900/40 px-4 py-3 transition hover:border-zinc-700 hover:bg-zinc-900/80"
    >
      <Icon className="size-5 shrink-0 text-zinc-400" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-zinc-100">{label}</p>
        <p className="text-xs text-zinc-500">{description}</p>
      </div>
      <span className="text-2xl font-semibold tabular-nums text-zinc-200">
        {count ?? '—'}
      </span>
    </Link>
  )
}
