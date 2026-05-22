import type { PullRequestMetadata } from '#/lib/github/types'

interface PrMetadataHeaderProps {
  metadata: PullRequestMetadata
}

export function PrMetadataHeader({ metadata }: PrMetadataHeaderProps) {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950/80 px-6 py-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h1 className="truncate text-xl font-semibold text-zinc-50">
            {metadata.title}
          </h1>
          <p className="text-sm text-zinc-400">
            <span className="text-zinc-300">
              {metadata.owner}/{metadata.repo}
            </span>
            {' · '}
            #{metadata.number} by @{metadata.authorLogin}
          </p>
          <p className="font-mono text-xs text-zinc-500">
            {metadata.baseBranch} ({metadata.baseSha}) → {metadata.headBranch}{' '}
            ({metadata.headSha})
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2 text-sm">
          <a
            href={metadata.htmlUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-zinc-700 px-3 py-1.5 text-zinc-300 transition hover:border-zinc-500 hover:text-zinc-100"
          >
            Open on GitHub
          </a>
          <p className="text-zinc-500">
            {metadata.changedFiles} files ·{' '}
            <span className="text-emerald-400">+{metadata.additions}</span>{' '}
            <span className="text-rose-400">-{metadata.deletions}</span>
          </p>
        </div>
      </div>
    </header>
  )
}
