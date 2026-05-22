import { Link, createFileRoute } from '@tanstack/react-router'
import { TokenSettings } from '#/components/TokenSettings'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  return (
    <div className="px-6 py-8">
      <Link
        to="/"
        className="mb-6 inline-block text-sm text-zinc-400 transition hover:text-zinc-200"
      >
        ← Back
      </Link>
      <TokenSettings />
    </div>
  )
}
