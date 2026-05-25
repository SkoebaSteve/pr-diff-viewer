import { GitHubApiError } from '#/lib/github/types'

const GITHUB_API = 'https://api.github.com'

export interface AuthorizedRepository {
  owner: string
  repo: string
  fullName: string
  pushedAt: string
  isPrivate: boolean
  description: string | null
}

interface GitHubRepoResponse {
  name: string
  full_name: string
  private: boolean
  description: string | null
  pushed_at: string | null
  owner: { login: string }
}

export async function fetchAuthorizedRepositories(
  token: string,
): Promise<AuthorizedRepository[]> {
  const repos: AuthorizedRepository[] = []
  let page = 1

  while (true) {
    const response = await githubFetch(
      token,
      `/user/repos?per_page=100&page=${page}&sort=pushed&affiliation=owner,collaborator,organization_member`,
    )

    if (!response.ok) {
      throw await toReposApiError(response)
    }

    const pageRepos = (await response.json()) as GitHubRepoResponse[]

    for (const repo of pageRepos) {
      repos.push({
        owner: repo.owner.login,
        repo: repo.name,
        fullName: repo.full_name,
        pushedAt: repo.pushed_at ?? '',
        isPrivate: repo.private,
        description: repo.description,
      })
    }

    if (pageRepos.length < 100) {
      break
    }

    page += 1
  }

  return repos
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

async function toReposApiError(response: Response): Promise<GitHubApiError> {
  let message = 'Failed to load authorized repositories.'

  try {
    const body = (await response.json()) as { message?: string }
    if (body.message) {
      message = body.message
    }
  } catch {
    // ignore JSON parse errors
  }

  if (response.status === 403) {
    message = `${message} Your token may need broader repository access on the organizations you use.`
  }

  return new GitHubApiError(message, response.status)
}
