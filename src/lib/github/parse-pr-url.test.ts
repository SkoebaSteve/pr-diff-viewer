import { describe, expect, it } from 'vitest'
import { parsePullRequestUrl, pullRequestPath } from '#/lib/github/parse-pr-url'

describe('parsePullRequestUrl', () => {
  it('parses a full GitHub PR URL', () => {
    expect(
      parsePullRequestUrl('https://github.com/qonto/qonto-web/pull/12345'),
    ).toEqual({
      owner: 'qonto',
      repo: 'qonto-web',
      number: 12345,
    })
  })

  it('parses a path-style PR reference', () => {
    expect(parsePullRequestUrl('qonto/qonto-web/pull/99')).toEqual({
      owner: 'qonto',
      repo: 'qonto-web',
      number: 99,
    })
  })

  it('returns null for invalid input', () => {
    expect(parsePullRequestUrl('https://github.com/qonto/qonto-web')).toBeNull()
  })
})

describe('pullRequestPath', () => {
  it('builds a review route path', () => {
    expect(
      pullRequestPath({ owner: 'qonto', repo: 'qonto-web', number: 7 }),
    ).toBe('/qonto/qonto-web/pull/7')
  })
})
