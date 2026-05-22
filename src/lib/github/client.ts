import { assemblePullRequestDiff } from '#/lib/github/assemble-pull-request-diff'
import type { GitHubPullRequestFile } from '#/lib/github/assemble-pull-request-diff'
import type {
  PullRequestCoordinates,
  PullRequestMetadata,
  PullRequestReviewPayload,
} from '#/lib/github/types'
import { GitHubApiError } from '#/lib/github/types'

const GITHUB_API = 'https://api.github.com'

interface GitHubPullRequestResponse {
  title: string
  html_url: string
  additions: number
  deletions: number
  changed_files: number
  user: { login: string }
  base: { ref: string; sha: string }
  head: { ref: string; sha: string }
}

export async function fetchPullRequestReview(
  token: string,
  coordinates: PullRequestCoordinates,
): Promise<PullRequestReviewPayload> {
  const metadata = await fetchPullRequestMetadata(token, coordinates)
  const files = await fetchPullRequestFiles(token, coordinates)
  const filesWithPatch = files.filter(
    (file) => file.patch != null && file.patch.trim().length > 0,
  ).length
  const filesWithoutPatch = files.length - filesWithPatch

  let rawDiff = assemblePullRequestDiff(files)

  if (metadata.changedFiles > files.length || rawDiff.trim().length === 0) {
    rawDiff = await fetchPullRequestDiff(token, coordinates)
  }

  return {
    metadata,
    rawDiff,
    filesWithPatch,
    filesWithoutPatch,
  }
}

export async function validateGitHubToken(token: string): Promise<{
  login: string
}> {
  const response = await githubFetch(token, '/user')

  if (!response.ok) {
    throw new GitHubApiError(
      'GitHub token is invalid or lacks required access.',
      response.status,
    )
  }

  const body = (await response.json()) as { login: string }
  return { login: body.login }
}

async function fetchPullRequestMetadata(
  token: string,
  coordinates: PullRequestCoordinates,
): Promise<PullRequestMetadata> {
  const { owner, repo, number } = coordinates
  const response = await githubFetch(
    token,
    `/repos/${owner}/${repo}/pulls/${number}`,
  )

  if (!response.ok) {
    throw await toApiError(
      response,
      'Failed to load pull request metadata.',
      coordinates,
    )
  }

  const body = (await response.json()) as GitHubPullRequestResponse

  return {
    owner,
    repo,
    number,
    title: body.title,
    authorLogin: body.user.login,
    htmlUrl: body.html_url,
    baseBranch: body.base.ref,
    headBranch: body.head.ref,
    baseSha: body.base.sha.slice(0, 7),
    headSha: body.head.sha.slice(0, 7),
    additions: body.additions,
    deletions: body.deletions,
    changedFiles: body.changed_files,
  }
}

async function fetchPullRequestFiles(
  token: string,
  coordinates: PullRequestCoordinates,
): Promise<GitHubPullRequestFile[]> {
  const { owner, repo, number } = coordinates
  const files: GitHubPullRequestFile[] = []
  let page = 1

  while (true) {
    const response = await githubFetch(
      token,
      `/repos/${owner}/${repo}/pulls/${number}/files?per_page=100&page=${page}`,
    )

    if (!response.ok) {
      throw await toApiError(
        response,
        'Failed to load pull request files.',
        coordinates,
      )
    }

    const pageFiles = (await response.json()) as GitHubPullRequestFile[]
    files.push(...pageFiles)

    if (pageFiles.length < 100) {
      break
    }

    page += 1
  }

  return files
}

async function fetchPullRequestDiff(
  token: string,
  coordinates: PullRequestCoordinates,
): Promise<string> {
  const { owner, repo, number } = coordinates
  const response = await githubFetch(
    token,
    `/repos/${owner}/${repo}/pulls/${number}`,
    {
      headers: {
        Accept: 'application/vnd.github.diff',
      },
    },
  )

  if (!response.ok) {
    throw await toApiError(
      response,
      'Failed to load pull request diff.',
      coordinates,
    )
  }

  return response.text()
}

async function githubFetch(
  token: string,
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${token}`)
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/vnd.github+json')
  }
  headers.set('X-GitHub-Api-Version', '2022-11-28')

  return fetch(`${GITHUB_API}${path}`, {
    ...init,
    headers,
  })
}

export async function checkRepositoryAccess(
  token: string,
  { owner, repo }: Pick<PullRequestCoordinates, 'owner' | 'repo'>,
): Promise<{ accessible: boolean; message: string }> {
  const response = await githubFetch(token, `/repos/${owner}/${repo}`)

  if (response.ok) {
    return { accessible: true, message: `Can access ${owner}/${repo}.` }
  }

  const error = await toApiError(
    response,
    'Repository is not accessible with the current token.',
    { owner, repo, number: 0 },
  )

  return { accessible: false, message: error.message }
}

async function toApiError(
  response: Response,
  fallbackMessage: string,
  coordinates?: PullRequestCoordinates,
): Promise<GitHubApiError> {
  let message = fallbackMessage

  try {
    const body = (await response.json()) as {
      message?: string
      documentation_url?: string
    }
    if (body.message) {
      message = body.message
    }
  } catch {
    // ignore JSON parse errors
  }

  if (response.status === 404 && coordinates) {
    const { owner, repo, number } = coordinates
    const target =
      number > 0
        ? `pull request #${number} in ${owner}/${repo}`
        : `repository ${owner}/${repo}`

    message = `${message} — Could not load ${target}. For private repos this usually means your fine-grained PAT does not include the "${owner}" resource owner, repository access to "${repo}", and **Pull requests (Read)** plus **Contents (Read)**.`
  }

  if (response.status === 401) {
    message = `${message} — Your GitHub token is missing or invalid. Re-save it in Settings.`
  }

  if (response.status === 403) {
    message = `${message} — Your token is authenticated but lacks permission for this resource.`
  }

  return new GitHubApiError(message, response.status)
}
