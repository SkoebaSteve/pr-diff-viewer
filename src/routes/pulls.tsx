import { Link, createFileRoute } from '@tanstack/react-router'
import { AuthoredPrSection } from '#/components/AuthoredPrSection'
import { listMyOpenPullRequests } from '#/server/pulls'
import { getTokenStatus } from '#/server/token'

export const Route = createFileRoute('/pulls')({
  loader: async () => {
    const tokenStatus = await getTokenStatus()

    if (!tokenStatus.configured) {
      return {
        tokenStatus,
        pullRequests: null,
        errorMessage: null,
      }
    }

    try {
      const result = await listMyOpenPullRequests()
      return {
        tokenStatus,
        pullRequests: result.items,
        errorMessage: null,
      }
    } catch (error) {
      return {
        tokenStatus,
        pullRequests: [],
        errorMessage:
          error instanceof Error
            ? error.message
            : 'Failed to load your open pull requests.',
      }
    }
  },
  component: PullsPage,
})

function PullsPage() {
  const { tokenStatus, pullRequests, errorMessage } = Route.useLoaderData()

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-xl font-semibold text-zinc-50">Pull requests</h1>
      <p className="mt-1 text-sm text-zinc-400">
        Open pull requests you authored on GitHub.
      </p>

      {!tokenStatus.configured ? (
        <p className="mt-6 rounded-lg border border-amber-900/50 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
          Configure a GitHub fine-grained PAT in{' '}
          <Link to="/settings" className="underline">
            Settings
          </Link>{' '}
          to load your pull requests.
        </p>
      ) : null}

      {tokenStatus.configured && pullRequests != null ? (
        <div className="mt-8">
          <AuthoredPrSection
            pullRequests={pullRequests}
            errorMessage={errorMessage}
          />
        </div>
      ) : null}
    </div>
  )
}
