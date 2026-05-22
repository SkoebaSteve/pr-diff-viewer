import type { CodeViewDiffItem } from '@pierre/diffs/react'
import type { ChangeTypes, FileDiffMetadata } from '@pierre/diffs'
import type { GitStatus, GitStatusEntry } from '@pierre/trees'
import type { ParsedPullRequestDiff } from '#/lib/diff/parse-pull-request-diff'

export interface ReviewFileEntry {
  id: string
  path: string
  fileDiff: FileDiffMetadata
  gitStatus: GitStatus
}

export interface PullRequestReviewModel {
  codeViewItems: CodeViewDiffItem[]
  fileEntries: ReviewFileEntry[]
  treePaths: string[]
  gitStatus: GitStatusEntry[]
}

export function buildPullRequestReviewModel(
  parsed: ParsedPullRequestDiff,
): PullRequestReviewModel {
  const fileEntries = parsed.files.map((fileDiff, index) => {
    const path = fileDiff.name
    const id = createReviewFileId(path, index)

    return {
      id,
      path,
      fileDiff,
      gitStatus: mapChangeTypeToGitStatus(fileDiff.type),
    }
  })

  return {
    codeViewItems: fileEntries.map((entry) => ({
      id: entry.id,
      type: 'diff' as const,
      fileDiff: entry.fileDiff,
      version: 0,
    })),
    fileEntries,
    treePaths: fileEntries.map((entry) => entry.path),
    gitStatus: fileEntries.map((entry) => ({
      path: entry.path,
      status: entry.gitStatus,
    })),
  }
}

export function createReviewFileId(path: string, index: number): string {
  return `diff:${index}:${path}`
}

export function findReviewFileEntryByPath(
  fileEntries: ReviewFileEntry[],
  path: string,
): ReviewFileEntry | undefined {
  const directMatch = fileEntries.find((entry) => entry.path === path)
  if (directMatch) {
    return directMatch
  }

  const normalizedPath = path.startsWith('f::') ? path.slice(3) : path
  return fileEntries.find((entry) => entry.path === normalizedPath)
}

function mapChangeTypeToGitStatus(type: ChangeTypes): GitStatus {
  switch (type) {
    case 'new':
      return 'added'
    case 'deleted':
      return 'deleted'
    case 'rename-pure':
    case 'rename-changed':
      return 'renamed'
    case 'change':
    default:
      return 'modified'
  }
}
