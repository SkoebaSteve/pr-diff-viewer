import { describe, expect, it } from 'vitest'
import { parsePullRequestUrl, pullRequestPath } from '#/lib/github/parse-pr-url'

describe('parsePullRequestUrl', () => {
  it('parses a full GitHub PR URL', () => {
    expect(
      parsePullRequestUrl('https://github.com/example-org/example-repo/pull/12345'),
    ).toEqual({
      owner: 'example-org',
      repo: 'example-repo',
      number: 12345,
    })
  })

  it('parses a path-style PR reference', () => {
    expect(parsePullRequestUrl('example-org/example-repo/pull/99')).toEqual({
      owner: 'example-org',
      repo: 'example-repo',
      number: 99,
    })
  })

  it('returns null for invalid input', () => {
    expect(parsePullRequestUrl('https://github.com/example-org/example-repo')).toBeNull()
  })
})

describe('pullRequestPath', () => {
  it('builds a review route path', () => {
    expect(
      pullRequestPath({ owner: 'example-org', repo: 'example-repo', number: 7 }),
    ).toBe('/example-org/example-repo/pull/7')
  })
})
