import { useEffect, useState } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { verifyRepositoryAccess } from '#/server/access'
import { clearToken, getTokenStatus, saveToken } from '#/server/token'

export function TokenSettings() {
  const getStatus = useServerFn(getTokenStatus)
  const save = useServerFn(saveToken)
  const clear = useServerFn(clearToken)
  const verifyAccess = useServerFn(verifyRepositoryAccess)

  const [configured, setConfigured] = useState<boolean | null>(null)
  const [token, setToken] = useState('')
  const [login, setLogin] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [testOwner, setTestOwner] = useState('qonto-private')
  const [testRepo, setTestRepo] = useState('qonto-web')
  const [accessResult, setAccessResult] = useState<string | null>(null)
  const [isTestingAccess, setIsTestingAccess] = useState(false)

  async function refreshStatus() {
    const status = await getStatus()
    setConfigured(status.configured)
  }

  useEffect(() => {
    void refreshStatus()
  }, [])

  async function handleSave(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setIsSaving(true)

    try {
      const result = await save({ data: { token: token.trim() } })
      setLogin(result.login)
      setToken('')
      setConfigured(true)
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Failed to save GitHub token.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handleTestAccess() {
    setError(null)
    setAccessResult(null)
    setIsTestingAccess(true)

    try {
      const result = await verifyAccess({
        data: { owner: testOwner.trim(), repo: testRepo.trim() },
      })
      setAccessResult(result.message)
    } catch (testError) {
      setAccessResult(
        testError instanceof Error
          ? testError.message
          : 'Repository access check failed.',
      )
    } finally {
      setIsTestingAccess(false)
    }
  }

  async function handleClear() {
    setError(null)

    try {
      await clear()
      setConfigured(false)
      setLogin(null)
      setToken('')
    } catch (clearError) {
      setError(
        clearError instanceof Error
          ? clearError.message
          : 'Failed to remove GitHub token.',
      )
    }
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-100">GitHub token</h1>
        <p className="mt-2 text-sm text-zinc-400">
          The app stores a fine-grained personal access token in your OS
          keychain. The server uses it to load private pull requests and your
          review queue. Nothing is sent to a third party besides GitHub.
        </p>
      </div>

      <div className="space-y-4 rounded-lg border border-zinc-800 bg-zinc-900/60 p-4 text-sm text-zinc-300">
        <h2 className="font-medium text-zinc-100">
          Create a fine-grained PAT on GitHub
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-zinc-400">
          <li>
            Open{' '}
            <a
              href="https://github.com/settings/personal-access-tokens"
              target="_blank"
              rel="noreferrer"
              className="text-sky-400 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-300"
            >
              GitHub → Settings → Developer settings → Personal access tokens
            </a>
            . Under <span className="text-zinc-300">Fine-grained tokens</span>,
            choose <span className="text-zinc-300">Generate new token</span>.
          </li>
          <li>
            <span className="text-zinc-300">Token name</span>: anything you
            recognize (for example <code className="text-zinc-300">PR Diff Viewer</code>
            ). Set an expiration you are comfortable with.
          </li>
          <li>
            <span className="text-zinc-300">Resource owner</span>: pick the
            organization that owns the repo, for example{' '}
            <code className="text-zinc-300">qonto-private</code>. Do not use
            your personal account as the owner if the pull requests live in the
            org — otherwise private org repos return 404.
          </li>
          <li>
            <span className="text-zinc-300">Repository access</span>: choose{' '}
            <span className="text-zinc-300">Only select repositories</span>,
            then add every repo you want to review (at minimum{' '}
            <code className="text-zinc-300">qonto-private/qonto-web</code>).
          </li>
          <li>
            <span className="text-zinc-300">Repository permissions</span> (under
            the Repositories permissions tab):
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <span className="text-zinc-300">Contents</span>: Read-only —
                required so GitHub returns patch text. Without this, the diff
                stays empty even when pull requests load.
              </li>
              <li>
                <span className="text-zinc-300">Pull requests</span>: Read-only
                — metadata and file list for a PR.
              </li>
              <li>
                <span className="text-zinc-300">Metadata</span>: Read-only
                (GitHub marks this as required).
              </li>
              <li>
                <span className="text-zinc-300">Issues</span>: Read-only —
                recommended so the home page can load pull requests awaiting
                your review via the GitHub search API.
              </li>
            </ul>
          </li>
          <li>
            Click <span className="text-zinc-300">Generate token</span>, copy
            the token once (it starts with <code className="text-zinc-300">github_pat_</code>
            ), then paste it below and save.
          </li>
          <li>
            If your organization uses SSO, open the token on GitHub and click{' '}
            <span className="text-zinc-300">Configure SSO</span> → Authorize for{' '}
            <code className="text-zinc-300">qonto-private</code> before testing.
          </li>
        </ol>
        <p className="text-xs text-zinc-500">
          Your token should look like the example: resource owner{' '}
          <code className="text-zinc-400">qonto-private</code>, selected repo{' '}
          <code className="text-zinc-400">qonto-web</code>, Contents + Pull
          requests + Metadata (and ideally Issues) set to Read-only.
        </p>
      </div>

      <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4 text-sm">
        <p>
          Status:{' '}
          <span className="font-medium text-zinc-200">
            {configured == null
              ? 'Checking…'
              : configured
                ? 'Configured'
                : 'Not configured'}
          </span>
        </p>
        {login ? (
          <p className="mt-1 text-zinc-400">Validated as @{login}</p>
        ) : null}
      </div>

      <form className="space-y-4" onSubmit={handleSave}>
        <label className="block space-y-2">
          <span className="text-sm font-medium text-zinc-300">
            Fine-grained PAT
          </span>
          <input
            type="password"
            autoComplete="off"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            placeholder="github_pat_…"
            className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-sky-500/0 transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30"
          />
        </label>

        {error ? (
          <p className="text-sm text-rose-400" role="alert">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isSaving || token.trim().length === 0}
            className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? 'Validating…' : 'Save token'}
          </button>
          <button
            type="button"
            onClick={() => void handleClear()}
            className="rounded-md border border-zinc-700 px-4 py-2 text-sm text-zinc-300 transition hover:border-zinc-500 hover:text-zinc-100"
          >
            Remove token
          </button>
        </div>
      </form>

      {configured ? (
        <div className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-900/60 p-4">
          <h2 className="text-sm font-medium text-zinc-200">
            Test repository access
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-sm">
              <span className="text-zinc-400">Owner</span>
              <input
                value={testOwner}
                onChange={(event) => setTestOwner(event.target.value)}
                className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="text-zinc-400">Repo</span>
              <input
                value={testRepo}
                onChange={(event) => setTestRepo(event.target.value)}
                className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={() => void handleTestAccess()}
            disabled={isTestingAccess}
            className="rounded-md border border-zinc-700 px-3 py-2 text-sm text-zinc-300 transition hover:border-zinc-500"
          >
            {isTestingAccess ? 'Checking…' : 'Test access'}
          </button>
          {accessResult ? (
            <p className="text-sm text-zinc-400">{accessResult}</p>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
