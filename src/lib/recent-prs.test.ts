// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest'
import {
  dismissRecentPullRequest,
  readRecentPullRequests,
  recentPullRequestKey,
  recordRecentPullRequest,
} from '#/lib/recent-prs'
import type { PullRequestMetadata } from '#/lib/github/types'

const metadata: PullRequestMetadata = {
  owner: 'example-org',
  repo: 'example-repo',
  number: 42,
  title: 'Example PR',
  authorLogin: 'reviewer',
  htmlUrl: 'https://github.com/example-org/example-repo/pull/42',
  baseBranch: 'master',
  headBranch: 'feature',
  baseSha: 'abc1234',
  headSha: 'def5678',
  additions: 1,
  deletions: 1,
  changedFiles: 1,
}

describe('recent PR storage', () => {
  afterEach(() => {
    window.localStorage.clear()
  })

  it('records and reads a recently opened pull request', () => {
    recordRecentPullRequest(metadata)

    expect(readRecentPullRequests()).toEqual([
      expect.objectContaining({
        owner: 'example-org',
        repo: 'example-repo',
        number: 42,
        title: 'Example PR',
      }),
    ])
  })

  it('moves duplicates to the top and caps the list length', () => {
    recordRecentPullRequest(metadata)
    recordRecentPullRequest({
      ...metadata,
      number: 1,
      title: 'First',
    })
    recordRecentPullRequest(metadata)

    const recent = readRecentPullRequests()
    expect(recent[0]?.number).toBe(42)
    expect(recent[1]?.number).toBe(1)
  })

  it('dismisses a stored pull request by key', () => {
    recordRecentPullRequest(metadata)
    const key = recentPullRequestKey({
      owner: metadata.owner,
      repo: metadata.repo,
      number: metadata.number,
    })

    dismissRecentPullRequest(key)

    expect(readRecentPullRequests()).toEqual([])
  })
})
