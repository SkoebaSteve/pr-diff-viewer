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
          Store a fine-grained personal access token in your OS keychain. It
          needs **Pull requests (Read)** and **Contents (Read)** on the target
          org/repo. Contents is required for patch text; pull requests alone only
          returns file metadata.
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
