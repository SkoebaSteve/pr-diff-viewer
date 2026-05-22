import { describe, expect, it } from 'vitest'
import { parseRepositoryUrl } from '#/lib/github/fetch-review-queue'

describe('parseRepositoryUrl', () => {
  it('extracts owner and repo from a GitHub API repository URL', () => {
    expect(
      parseRepositoryUrl('https://api.github.com/repos/example-org/example-repo'),
    ).toEqual({
      owner: 'example-org',
      repo: 'example-repo',
    })
  })

  it('returns null for unexpected URLs', () => {
    expect(parseRepositoryUrl('https://github.com/example-org/example-repo')).toBe(
      null,
    )
  })
})
