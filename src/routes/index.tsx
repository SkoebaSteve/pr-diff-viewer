import { useState } from 'react'
import { ClientOnly, Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { RecentPrSection } from '#/components/RecentPrSection'
import { ReviewQueueSection } from '#/components/ReviewQueueSection'
import {
  parsePullRequestUrl,
  pullRequestPath,
} from '#/lib/github/parse-pr-url'
import { listReviewQueuePullRequests } from '#/server/home'
import { getTokenStatus } from '#/server/token'

export const Route = createFileRoute('/')({
  loader: async () => {
    const tokenStatus = await getTokenStatus()

    if (!tokenStatus.configured) {
      return {
        tokenStatus,
        reviewQueue: null,
        reviewQueueError: null,
      }
    }

    try {
      const reviewQueue = await listReviewQueuePullRequests()
      return {
        tokenStatus,
        reviewQueue,
        reviewQueueError: null,
      }
    } catch (error) {
      return {
        tokenStatus,
        reviewQueue: [],
        reviewQueueError:
          error instanceof Error
            ? error.message
            : 'Failed to load pull requests awaiting your review.',
      }
    }
  },
  component: HomePage,
})

function HomePage() {
  const navigate = useNavigate()
  const { tokenStatus, reviewQueue, reviewQueueError } = Route.useLoaderData()
  const [prInput, setPrInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)

    const coordinates = parsePullRequestUrl(prInput)
    if (!coordinates) {
      setError('Enter a valid GitHub pull request URL or path.')
      return
    }

    void navigate({ to: pullRequestPath(coordinates) })
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl flex-col px-6 py-12">
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold text-zinc-50">PR Diff Viewer</h1>
        <p className="text-zinc-400">
          Review GitHub pull request diffs with a fast virtualized diff surface
          and changed-files navigation.
        </p>
      </div>

      {!tokenStatus.configured ? (
        <p className="mt-6 rounded-lg border border-amber-900/50 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
          Configure a GitHub fine-grained PAT in{' '}
          <Link to="/settings" className="underline">
            Settings
          </Link>{' '}
          before opening private pull requests or loading your review queue.
        </p>
      ) : null}

      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-2">
          <span className="text-sm font-medium text-zinc-300">
            GitHub pull request URL
          </span>
          <input
            value={prInput}
            onChange={(event) => setPrInput(event.target.value)}
            placeholder="https://github.com/org/repo/pull/123"
            className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30"
          />
        </label>

        {error ? (
          <p className="text-sm text-rose-400" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-500"
        >
          Open review
        </button>
      </form>

      <div className="mt-10 space-y-10">
        {tokenStatus.configured && reviewQueue != null ? (
          <ReviewQueueSection
            pullRequests={reviewQueue}
            errorMessage={reviewQueueError}
          />
        ) : null}

        <ClientOnly>
          <RecentPrSection />
        </ClientOnly>
      </div>
    </div>
  )
}
