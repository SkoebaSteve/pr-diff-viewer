import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/repos/$owner/$repo')({
  component: RepoPlaceholderPage,
})

function RepoPlaceholderPage() {
  const { owner, repo } = Route.useParams()

  return (
    <div className="flex h-full min-h-[calc(100vh-3.5rem)] items-center justify-center px-6">
      <div className="max-w-md text-center">
        <p className="text-sm font-medium text-zinc-300">
          {owner}/{repo}
        </p>
        <p className="mt-2 text-sm text-zinc-500">
          Repository view coming soon — files, README, and more.
        </p>
      </div>
    </div>
  )
}
