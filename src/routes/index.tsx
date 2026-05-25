import { useState } from 'react'
import { ClientOnly, Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { AuthoredPrSection } from '#/components/AuthoredPrSection'
import { OverviewCountCards } from '#/components/OverviewCountCards'
import { RecentPrSection } from '#/components/RecentPrSection'
import {
  parsePullRequestUrl,
  pullRequestPath,
} from '#/lib/github/parse-pr-url'
import { getTabCounts } from '#/server/counts'
import { listMyOpenPullRequests } from '#/server/pulls'
import { getTokenStatus } from '#/server/token'

export const Route = createFileRoute('/')({
  loader: async () => {
    const tokenStatus = await getTokenStatus()

    if (!tokenStatus.configured) {
      return {
        tokenStatus,
        tabCounts: { myPrs: null, reviews: null },
        myPullRequests: null,
        myPullRequestsError: null,
      }
    }

    const tabCounts = await getTabCounts()

    try {
      const myPrs = await listMyOpenPullRequests()
      return {
        tokenStatus,
        tabCounts,
        myPullRequests: myPrs.items,
        myPullRequestsError: null,
      }
    } catch (error) {
      return {
        tokenStatus,
        tabCounts,
        myPullRequests: [],
        myPullRequestsError:
          error instanceof Error
            ? error.message
            : 'Failed to load your open pull requests.',
      }
    }
  },
  component: HomePage,
})

function HomePage() {
  const navigate = useNavigate()
  const { tokenStatus, tabCounts, myPullRequests, myPullRequestsError } =
    Route.useLoaderData()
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
    <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-3xl flex-col px-6 py-8">
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold text-zinc-50">Overview</h1>
        <p className="text-sm text-zinc-400">
          Your pull requests, review queue, and recently opened reviews.
        </p>
      </div>

      {!tokenStatus.configured ? (
        <p className="mt-6 rounded-lg border border-amber-900/50 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
          Configure a GitHub fine-grained PAT in{' '}
          <Link to="/settings" className="underline">
            Settings
          </Link>{' '}
          before opening private pull requests or loading your queues.
        </p>
      ) : null}

      {tokenStatus.configured ? (
        <div className="mt-6">
          <OverviewCountCards
            myPrsCount={tabCounts.myPrs}
            reviewsCount={tabCounts.reviews}
          />
        </div>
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
        {tokenStatus.configured && myPullRequests != null ? (
          <AuthoredPrSection
            pullRequests={myPullRequests}
            errorMessage={myPullRequestsError}
            limit={10}
          />
        ) : null}

        <ClientOnly>
          <RecentPrSection />
        </ClientOnly>
      </div>
    </div>
  )
}
