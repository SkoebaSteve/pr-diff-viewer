import { useEffect } from 'react'
import type { PullRequestMetadata } from '#/lib/github/types'
import { recordRecentPullRequest } from '#/lib/recent-prs'

interface RecordRecentPullRequestProps {
  metadata: PullRequestMetadata
}

export function RecordRecentPullRequest({ metadata }: RecordRecentPullRequestProps) {
  useEffect(() => {
    recordRecentPullRequest(metadata)
  }, [metadata])

  return null
}
