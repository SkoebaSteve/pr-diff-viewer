import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { fetchPullRequest } from '#/server/pr'
import { PrLoadError } from '#/components/PrLoadError'
import { PrReviewSurface } from '#/components/PrReviewSurface'
import { RecordRecentPullRequest } from '#/components/RecordRecentPullRequest'

export const Route = createFileRoute('/$owner/$repo/pull/$number')({
  loader: async ({ params }) =>
    fetchPullRequest({
      data: {
        owner: params.owner,
        repo: params.repo,
        number: params.number,
      },
    }),
  errorComponent: ({ error, params }) => (
    <PrLoadError
      error={error}
      owner={params.owner}
      repo={params.repo}
      number={params.number}
    />
  ),
  component: PullReviewPage,
})

function PullReviewPage() {
  const payload = Route.useLoaderData()

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1">
        <ClientOnly fallback={<ReviewLoading />}>
          <div className="h-full min-h-0">
            <RecordRecentPullRequest metadata={payload.metadata} />
            <PrReviewSurface payload={payload} />
          </div>
        </ClientOnly>
      </div>
    </div>
  )
}

function ReviewLoading() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-zinc-400">
      Loading review surface…
    </div>
  )
}
