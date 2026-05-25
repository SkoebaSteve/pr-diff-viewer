import type { PullRequestListEntry } from '#/lib/github/types'
import { GitHubApiError } from '#/lib/github/types'

const GITHUB_API = 'https://api.github.com'

export interface GitHubSearchIssuesResponse {
  total_count: number
  items: GitHubSearchIssueItem[]
}

export interface GitHubSearchIssueItem {
  number: number
  title: string
  html_url: string
  updated_at: string
  user: { login: string }
  repository_url: string
}

export async function searchPullRequests(
  token: string,
  query: string,
  perPage = 30,
): Promise<{ totalCount: number; items: PullRequestListEntry[] }> {
  const encodedQuery = encodeURIComponent(query)
  const response = await githubFetch(
    token,
    `/search/issues?q=${encodedQuery}&sort=updated&order=desc&per_page=${perPage}`,
  )

  if (!response.ok) {
    throw await toSearchApiError(response)
  }

  const body = (await response.json()) as GitHubSearchIssuesResponse

  return {
    totalCount: body.total_count,
    items: body.items
      .map(parseSearchIssueToListEntry)
      .filter((entry): entry is PullRequestListEntry => entry != null),
  }
}

export function parseSearchIssueToListEntry(
  item: GitHubSearchIssueItem,
): PullRequestListEntry | null {
  const coordinates = parseRepositoryUrl(item.repository_url)
  if (!coordinates) {
    return null
  }

  return {
    owner: coordinates.owner,
    repo: coordinates.repo,
    number: item.number,
    title: item.title,
    authorLogin: item.user.login,
    htmlUrl: item.html_url,
    updatedAt: item.updated_at,
  }
}

export function parseRepositoryUrl(
  repositoryUrl: string,
): Pick<PullRequestListEntry, 'owner' | 'repo'> | null {
  const match = /^https:\/\/api\.github\.com\/repos\/([^/]+)\/([^/]+)\/?$/i.exec(
    repositoryUrl,
  )

  if (!match) {
    return null
  }

  return {
    owner: match[1],
    repo: match[2],
  }
}

async function githubFetch(
  token: string,
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${token}`)
  headers.set('Accept', 'application/vnd.github+json')
  headers.set('X-GitHub-Api-Version', '2022-11-28')

  return fetch(`${GITHUB_API}${path}`, {
    ...init,
    headers,
  })
}

async function toSearchApiError(response: Response): Promise<GitHubApiError> {
  let message = 'Failed to load pull requests from GitHub search.'

  try {
    const body = (await response.json()) as { message?: string }
    if (body.message) {
      message = body.message
    }
  } catch {
    // ignore JSON parse errors
  }

  if (response.status === 403) {
    message = `${message} Your token may need broader repository access or Issues (Read) on the organizations you review.`
  }

  return new GitHubApiError(message, response.status)
}
