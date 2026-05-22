import { useCallback, useMemo, useRef, useState } from 'react'
import type { PullRequestReviewPayload } from '#/lib/github/types'
import { parsePullRequestDiff } from '#/lib/diff/parse-pull-request-diff'
import {
  buildPullRequestReviewModel,
  findReviewFileEntryByPath,
} from '#/lib/diff/build-review-model'
import { PrMetadataHeader } from '#/components/PrMetadataHeader'
import { ChangedFilesTree } from '#/components/ChangedFilesTree'
import {
  ReviewCodeView,
  type ReviewCodeViewHandle,
} from '#/components/ReviewCodeView'

interface PrReviewSurfaceProps {
  payload: PullRequestReviewPayload
}

export function PrReviewSurface({ payload }: PrReviewSurfaceProps) {
  const codeViewRef = useRef<ReviewCodeViewHandle>(null)
  const reviewModel = useMemo(() => {
    const parsed = parsePullRequestDiff(payload.rawDiff)
    return buildPullRequestReviewModel(parsed)
  }, [payload.rawDiff])

  const [activeItemId, setActiveItemId] = useState<string | null>(
    reviewModel.fileEntries[0]?.id ?? null,
  )

  const activePath = useMemo(() => {
    return (
      reviewModel.fileEntries.find((entry) => entry.id === activeItemId)
        ?.path ?? null
    )
  }, [activeItemId, reviewModel.fileEntries])

  const handleFileSelect = useCallback((path: string) => {
    const entry = findReviewFileEntryByPath(reviewModel.fileEntries, path)
    if (!entry) {
      return
    }

    setActiveItemId(entry.id)
    codeViewRef.current?.scrollToItem(entry.id)
  }, [reviewModel.fileEntries])

  if (reviewModel.fileEntries.length === 0) {
    return (
      <div className="flex h-full flex-col">
        <PrMetadataHeader metadata={payload.metadata} />
        <div className="space-y-2 p-8 text-sm text-zinc-400">
          <p>Could not render a diff for this pull request.</p>
          {payload.metadata.changedFiles > 0 ? (
            <p>
              GitHub reports {payload.metadata.changedFiles} changed file
              {payload.metadata.changedFiles === 1 ? '' : 's'}
              {payload.filesWithPatch > 0
                ? ` (${payload.filesWithPatch} with patch text, ${payload.filesWithoutPatch} without).`
                : `, but none include patch text in the API response. Add **Contents: Read** to your fine-grained PAT (pull requests alone is not enough), then re-save the token in Settings.`}
            </p>
          ) : (
            <p>This pull request has no file changes.</p>
          )}
          {payload.rawDiff.trim().length === 0 ? (
            <p>The raw diff returned by GitHub was empty.</p>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PrMetadataHeader metadata={payload.metadata} />
      <div className="grid min-h-0 flex-1 grid-cols-[280px_minmax(0,1fr)]">
        <ChangedFilesTree
          paths={reviewModel.treePaths}
          gitStatus={reviewModel.gitStatus}
          activePath={activePath}
          onFileSelect={handleFileSelect}
        />
        <ReviewCodeView
          ref={codeViewRef}
          items={reviewModel.codeViewItems}
          fileEntries={reviewModel.fileEntries}
          activeItemId={activeItemId}
          onActiveItemChange={setActiveItemId}
        />
      </div>
    </div>
  )
}
