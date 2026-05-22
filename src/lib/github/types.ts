export interface PullRequestCoordinates {
  owner: string
  repo: string
  number: number
}

export interface PullRequestMetadata {
  owner: string
  repo: string
  number: number
  title: string
  authorLogin: string
  htmlUrl: string
  baseBranch: string
  headBranch: string
  baseSha: string
  headSha: string
  additions: number
  deletions: number
  changedFiles: number
}

export interface PullRequestListEntry {
  owner: string
  repo: string
  number: number
  title: string
  authorLogin: string
  htmlUrl: string
  updatedAt: string
}

export interface PullRequestReviewPayload {
  metadata: PullRequestMetadata
  rawDiff: string
  filesWithPatch: number
  filesWithoutPatch: number
}

export class GitHubApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'GitHubApiError'
    this.status = status
  }
}
