import { describe, expect, it, vi, afterEach } from 'vitest'
import { fetchAuthoredPullRequests } from '#/lib/github/fetch-authored-pull-requests'

describe('fetchAuthoredPullRequests', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('queries GitHub search for open PRs authored by the token user', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          total_count: 1,
          items: [
            {
              number: 7,
              title: 'My feature',
              html_url: 'https://github.com/acme/budgy/pull/7',
              updated_at: '2026-05-01T00:00:00Z',
              user: { login: 'me' },
              repository_url: 'https://api.github.com/repos/acme/budgy',
            },
          ],
        }),
        { status: 200 },
      ),
    )

    vi.stubGlobal('fetch', fetchMock)

    const result = await fetchAuthoredPullRequests('test-token')

    expect(result.totalCount).toBe(1)
    expect(result.items).toEqual([
      {
        owner: 'acme',
        repo: 'budgy',
        number: 7,
        title: 'My feature',
        authorLogin: 'me',
        htmlUrl: 'https://github.com/acme/budgy/pull/7',
        updatedAt: '2026-05-01T00:00:00Z',
      },
    ])

    const calledUrl = fetchMock.mock.calls[0][0] as string
    expect(calledUrl).toContain('/search/issues?q=')
    expect(decodeURIComponent(calledUrl)).toContain('is:pr is:open author:@me')
  })
})
