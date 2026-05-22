import { parsePatchFiles, type FileDiffMetadata, type ParsedPatch } from '@pierre/diffs'

export interface ParsedPullRequestDiff {
  patches: ParsedPatch[]
  files: FileDiffMetadata[]
}

export function parsePullRequestDiff(rawDiff: string): ParsedPullRequestDiff {
  const patches = parsePatchFiles(rawDiff, 'pr-diff')
  const files = patches.flatMap((patch) => patch.files)

  return { patches, files }
}
