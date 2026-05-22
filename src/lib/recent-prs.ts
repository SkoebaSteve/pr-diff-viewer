import type { PullRequestMetadata } from '#/lib/github/types'

const STORAGE_KEY = 'pr-diff-viewer:recent-prs:v1'
const MAX_RECENT = 25

export interface RecentPullRequest {
  owner: string
  repo: string
  number: number
  title: string
  authorLogin: string
  htmlUrl: string
  visitedAt: number
}

export function recentPullRequestKey({
  owner,
  repo,
  number,
}: Pick<RecentPullRequest, 'owner' | 'repo' | 'number'>): string {
  return `${owner}/${repo}#${number}`
}

export function readRecentPullRequests(): RecentPullRequest[] {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter(isRecentPullRequest)
  } catch {
    return []
  }
}

export function recordRecentPullRequest(metadata: PullRequestMetadata): void {
  if (typeof window === 'undefined') {
    return
  }

  const nextEntry: RecentPullRequest = {
    owner: metadata.owner,
    repo: metadata.repo,
    number: metadata.number,
    title: metadata.title,
    authorLogin: metadata.authorLogin,
    htmlUrl: metadata.htmlUrl,
    visitedAt: Date.now(),
  }

  const key = recentPullRequestKey(nextEntry)
  const withoutDuplicate = readRecentPullRequests().filter(
    (entry) => recentPullRequestKey(entry) !== key,
  )

  writeRecentPullRequests([nextEntry, ...withoutDuplicate].slice(0, MAX_RECENT))
}

export function dismissRecentPullRequest(key: string): void {
  if (typeof window === 'undefined') {
    return
  }

  const next = readRecentPullRequests().filter(
    (entry) => recentPullRequestKey(entry) !== key,
  )
  writeRecentPullRequests(next)
}

function writeRecentPullRequests(entries: RecentPullRequest[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

function isRecentPullRequest(value: unknown): value is RecentPullRequest {
  if (typeof value !== 'object' || value == null) {
    return false
  }

  const entry = value as Record<string, unknown>

  return (
    typeof entry.owner === 'string' &&
    typeof entry.repo === 'string' &&
    typeof entry.number === 'number' &&
    typeof entry.title === 'string' &&
    typeof entry.authorLogin === 'string' &&
    typeof entry.htmlUrl === 'string' &&
    typeof entry.visitedAt === 'number'
  )
}
