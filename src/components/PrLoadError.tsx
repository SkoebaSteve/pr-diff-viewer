import { Link } from '@tanstack/react-router'
import { GitHubApiError } from '#/lib/github/types'

interface PrLoadErrorProps {
  error: Error
  owner: string
  repo: string
  number: string
}

export function PrLoadError({ error, owner, repo, number }: PrLoadErrorProps) {
  const isGitHubApiError = error instanceof GitHubApiError
  const status = isGitHubApiError ? error.status : undefined

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-6 py-12">
      <h1 className="text-xl font-semibold text-zinc-50">
        Could not load pull request
      </h1>
      <p className="text-sm text-zinc-400">
        {owner}/{repo}#{number}
      </p>

      <div
        className="rounded-lg border border-rose-900/50 bg-rose-950/30 px-4 py-3 text-sm text-rose-100"
        role="alert"
      >
        {error.message}
        {status != null ? (
          <span className="mt-2 block text-rose-200/80">
            HTTP {status}
          </span>
        ) : null}
      </div>

      {status === 404 ? (
        <div className="space-y-2 text-sm text-zinc-400">
          <p className="font-medium text-zinc-300">For private repositories:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Fine-grained PAT resource owner must include{' '}
              <code className="text-zinc-200">{owner}</code>
            </li>
            <li>
              Repository access must include{' '}
              <code className="text-zinc-200">{repo}</code>
            </li>
            <li>Permissions: Pull requests (Read), Contents (Read)</li>
          </ul>
          <p>
            GitHub returns &quot;Not Found&quot; for private resources your token
            cannot see, even when the PR exists.
          </p>
        </div>
      ) : null}

      <div className="flex gap-3 text-sm">
        <Link
          to="/settings"
          className="rounded-md bg-sky-600 px-3 py-2 text-white transition hover:bg-sky-500"
        >
          Check token in Settings
        </Link>
        <Link
          to="/"
          className="rounded-md border border-zinc-700 px-3 py-2 text-zinc-300 transition hover:border-zinc-500"
        >
          Back home
        </Link>
      </div>
    </div>
  )
}
