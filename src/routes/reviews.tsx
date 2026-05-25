import { Link, createFileRoute } from '@tanstack/react-router'
import { ReviewQueueSection } from '#/components/ReviewQueueSection'
import { listReviewQueuePullRequests } from '#/server/home'
import { getTokenStatus } from '#/server/token'

export const Route = createFileRoute('/reviews')({
  loader: async () => {
    const tokenStatus = await getTokenStatus()

    if (!tokenStatus.configured) {
      return {
        tokenStatus,
        reviewQueue: null,
        errorMessage: null,
      }
    }

    try {
      const result = await listReviewQueuePullRequests()
      return {
        tokenStatus,
        reviewQueue: result.items,
        errorMessage: null,
      }
    } catch (error) {
      return {
        tokenStatus,
        reviewQueue: [],
        errorMessage:
          error instanceof Error
            ? error.message
            : 'Failed to load pull requests awaiting your review.',
      }
    }
  },
  component: ReviewsPage,
})

function ReviewsPage() {
  const { tokenStatus, reviewQueue, errorMessage } = Route.useLoaderData()

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-xl font-semibold text-zinc-50">Reviews</h1>
      <p className="mt-1 text-sm text-zinc-400">
        Pull requests where your review is requested on GitHub.
      </p>

      {!tokenStatus.configured ? (
        <p className="mt-6 rounded-lg border border-amber-900/50 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
          Configure a GitHub fine-grained PAT in{' '}
          <Link to="/settings" className="underline">
            Settings
          </Link>{' '}
          to load your review queue.
        </p>
      ) : null}

      {tokenStatus.configured && reviewQueue != null ? (
        <div className="mt-8">
          <ReviewQueueSection
            pullRequests={reviewQueue}
            errorMessage={errorMessage}
          />
        </div>
      ) : null}
    </div>
  )
}
