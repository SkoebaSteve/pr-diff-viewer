import { Link, createFileRoute } from '@tanstack/react-router'
import { listAuthorizedRepositories } from '#/server/repos'
import { getTokenStatus } from '#/server/token'

export const Route = createFileRoute('/repos/')({
  loader: async () => {
    const tokenStatus = await getTokenStatus()

    if (!tokenStatus.configured) {
      return {
        tokenStatus,
        repositories: null,
        errorMessage: null,
      }
    }

    try {
      const repositories = await listAuthorizedRepositories()
      return {
        tokenStatus,
        repositories,
        errorMessage: null,
      }
    } catch (error) {
      return {
        tokenStatus,
        repositories: [],
        errorMessage:
          error instanceof Error
            ? error.message
            : 'Failed to load authorized repositories.',
      }
    }
  },
  component: ReposPage,
})

function formatPushedAt(pushedAt: string): string {
  if (!pushedAt) {
    return ''
  }

  const date = new Date(pushedAt)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return `pushed ${date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })}`
}

function ReposPage() {
  const { tokenStatus, repositories, errorMessage } = Route.useLoaderData()

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-xl font-semibold text-zinc-50">Repos authorized</h1>
      <p className="mt-1 text-sm text-zinc-400">
        Repositories your fine-grained PAT can access. Click to open in a tab.
      </p>

      {!tokenStatus.configured ? (
        <p className="mt-6 rounded-lg border border-amber-900/50 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
          Configure a GitHub fine-grained PAT in{' '}
          <Link to="/settings" className="underline">
            Settings
          </Link>{' '}
          to list repositories.
        </p>
      ) : null}

      {errorMessage ? (
        <p className="mt-6 rounded-lg border border-rose-900/50 bg-rose-950/30 px-3 py-2 text-sm text-rose-300">
          {errorMessage}
        </p>
      ) : null}

      {tokenStatus.configured && repositories != null ? (
        <ul className="mt-8 space-y-2">
          {repositories.length === 0 ? (
            <li className="rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-500">
              No repositories found for this token.
            </li>
          ) : null}
          {repositories.map((repository) => (
            <li key={repository.fullName}>
              <Link
                to="/repos/$owner/$repo"
                params={{ owner: repository.owner, repo: repository.repo }}
                className="block rounded-lg border border-zinc-800/80 bg-zinc-900/40 px-3 py-2.5 transition hover:border-zinc-700 hover:bg-zinc-900/80"
              >
                <p className="text-sm font-medium text-zinc-100">
                  {repository.fullName}
                  {repository.isPrivate ? (
                    <span className="ml-2 text-xs text-zinc-500">private</span>
                  ) : null}
                </p>
                {repository.description ? (
                  <p className="mt-0.5 truncate text-xs text-zinc-500">
                    {repository.description}
                  </p>
                ) : null}
                {repository.pushedAt ? (
                  <p className="mt-0.5 text-xs text-zinc-600">
                    {formatPushedAt(repository.pushedAt)}
                  </p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
