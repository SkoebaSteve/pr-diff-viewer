import type { PullRequestCoordinates } from '#/lib/github/types'

const PR_URL_PATTERN =
  /^https?:\/\/(?:www\.)?github\.com\/(?<owner>[^/]+)\/(?<repo>[^/]+)\/pull\/(?<number>\d+)\/?(?:[?#].*)?$/i

const PR_PATH_PATTERN =
  /^(?:\/|)(?<owner>[^/]+)\/(?<repo>[^/]+)\/pull\/(?<number>\d+)\/?$/

export function parsePullRequestUrl(input: string): PullRequestCoordinates | null {
  const trimmed = input.trim()

  const urlMatch = PR_URL_PATTERN.exec(trimmed)
  if (urlMatch?.groups) {
    return toCoordinates(urlMatch.groups)
  }

  const pathMatch = PR_PATH_PATTERN.exec(trimmed)
  if (pathMatch?.groups) {
    return toCoordinates(pathMatch.groups)
  }

  return null
}

function toCoordinates(groups: {
  owner?: string
  repo?: string
  number?: string
}): PullRequestCoordinates | null {
  const owner = groups.owner
  const repo = groups.repo?.replace(/\.git$/i, '')
  const number = groups.number

  if (!owner || !repo || !number) {
    return null
  }

  return {
    owner,
    repo,
    number: Number.parseInt(number, 10),
  }
}

export function pullRequestPath({
  owner,
  repo,
  number,
}: PullRequestCoordinates): string {
  return `/${owner}/${repo}/pull/${number}`
}
