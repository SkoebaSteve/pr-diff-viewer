import { describe, expect, it } from 'vitest'
import { parseRepositoryUrl } from '#/lib/github/fetch-review-queue'

describe('parseRepositoryUrl', () => {
  it('extracts owner and repo from a GitHub API repository URL', () => {
    expect(
      parseRepositoryUrl('https://api.github.com/repos/qonto-private/qonto-web'),
    ).toEqual({
      owner: 'qonto-private',
      repo: 'qonto-web',
    })
  })

  it('returns null for unexpected URLs', () => {
    expect(parseRepositoryUrl('https://github.com/qonto-private/qonto-web')).toBe(
      null,
    )
  })
})
