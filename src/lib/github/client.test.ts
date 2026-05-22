import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchPullRequestReview } from '#/lib/github/client'

const coordinates = { owner: 'example-org', repo: 'example-repo', number: 123 }

describe('fetchPullRequestReview', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('uses the raw GitHub diff when the files API response is incomplete', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(pullRequestMetadata({ changed_files: 3 })))
      .mockResolvedValueOnce(
        jsonResponse([
          {
            filename: 'src/first.ts',
            status: 'modified',
            patch: '@@ -1 +1 @@\n-old\n+new',
          },
          {
            filename: 'src/second.ts',
            status: 'modified',
            patch: '@@ -1 +1 @@\n-old\n+new',
          },
        ]),
      )
      .mockResolvedValueOnce(textResponse('diff --git a/src/all.ts b/src/all.ts'))

    const payload = await fetchPullRequestReview('github_pat_test', coordinates)

    expect(payload.rawDiff).toBe('diff --git a/src/all.ts b/src/all.ts')
    const [, diffRequestInit] = fetchMock.mock.calls.at(-1) ?? []
    const diffHeaders = new Headers(diffRequestInit?.headers)
    expect(diffHeaders.get('Accept')).toBe('application/vnd.github.diff')
  })

  it('uses assembled file patches when the files API returns every changed file', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(pullRequestMetadata({ changed_files: 1 })))
      .mockResolvedValueOnce(
        jsonResponse([
          {
            filename: 'src/only.ts',
            status: 'modified',
            patch: '@@ -1 +1 @@\n-old\n+new',
          },
        ]),
      )

    const payload = await fetchPullRequestReview('github_pat_test', coordinates)

    expect(payload.rawDiff).toContain('diff --git a/src/only.ts b/src/only.ts')
    expect(payload.rawDiff).toContain('@@ -1 +1 @@')
  })
})

function pullRequestMetadata(overrides: { changed_files: number }) {
  return {
    title: 'Example PR',
    html_url: 'https://github.com/example-org/example-repo/pull/123',
    additions: 1,
    deletions: 1,
    changed_files: overrides.changed_files,
    user: { login: 'reviewer' },
    base: { ref: 'master', sha: 'abc1234567' },
    head: { ref: 'feature', sha: 'def1234567' },
  }
}

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

function textResponse(body: string): Response {
  return new Response(body, { status: 200 })
}
