import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { DEFAULT_THEMES } from '@pierre/diffs'
import {
  CodeView,
  type CodeViewDiffItem,
  type CodeViewHandle,
  type ThemeTypes,
} from '@pierre/diffs/react'
import type { ReviewFileEntry } from '#/lib/diff/build-review-model'

export interface ReviewCodeViewHandle {
  scrollToItem: (itemId: string) => void
}

interface ReviewCodeViewProps {
  items: CodeViewDiffItem[]
  fileEntries: ReviewFileEntry[]
  activeItemId: string | null
  onActiveItemChange: (itemId: string) => void
}

const HEADER_HEIGHT = 52
const LINE_HEIGHT = 20
const ITEM_GAP = 12
const VIEWPORT_PADDING = 8

function resolveActiveItemId(
  scrollTop: number,
  fileEntries: ReviewFileEntry[],
  diffStyle: 'split' | 'unified',
): string | null {
  let offset = VIEWPORT_PADDING

  for (const entry of fileEntries) {
    const lineCount =
      diffStyle === 'split'
        ? entry.fileDiff.splitLineCount
        : entry.fileDiff.unifiedLineCount
    const itemHeight = HEADER_HEIGHT + lineCount * LINE_HEIGHT + ITEM_GAP

    if (scrollTop < offset + itemHeight) {
      return entry.id
    }

    offset += itemHeight
  }

  return fileEntries.at(-1)?.id ?? null
}

export const ReviewCodeView = forwardRef<ReviewCodeViewHandle, ReviewCodeViewProps>(
  function ReviewCodeView(
    { items, fileEntries, activeItemId, onActiveItemChange },
    ref,
  ) {
    const codeViewRef = useRef<CodeViewHandle>(null)
    const scrollFrameRef = useRef<number | null>(null)
    const [diffStyle, setDiffStyle] = useState<'split' | 'unified'>('split')
    const [themeType, setThemeType] = useState<ThemeTypes>('dark')

    useImperativeHandle(ref, () => ({
      scrollToItem: (itemId: string) => {
        codeViewRef.current?.scrollTo({ id: itemId })
      },
    }))

    const options = useMemo(
      () => ({
        theme: DEFAULT_THEMES,
        themeType,
        diffStyle,
        overflow: 'scroll' as const,
        stickyHeaders: true,
        enableLineSelection: true,
        layout: { paddingTop: VIEWPORT_PADDING, paddingBottom: 24, gap: ITEM_GAP },
      }),
      [diffStyle, themeType],
    )

    const handleScroll = useCallback(
      (scrollTop: number) => {
        if (scrollFrameRef.current != null) {
          return
        }

        scrollFrameRef.current = window.requestAnimationFrame(() => {
          scrollFrameRef.current = null
          const nextActiveId = resolveActiveItemId(
            scrollTop,
            fileEntries,
            diffStyle,
          )

          if (nextActiveId && nextActiveId !== activeItemId) {
            onActiveItemChange(nextActiveId)
          }
        })
      },
      [activeItemId, diffStyle, fileEntries, onActiveItemChange],
    )

    return (
      <div className="flex h-full min-h-0 flex-col bg-zinc-900">
        <div className="flex items-center gap-2 border-b border-zinc-800 px-4 py-2">
          <button
            type="button"
            onClick={() => setDiffStyle('split')}
            className={`rounded px-2 py-1 text-xs ${
              diffStyle === 'split'
                ? 'bg-zinc-700 text-zinc-100'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Split
          </button>
          <button
            type="button"
            onClick={() => setDiffStyle('unified')}
            className={`rounded px-2 py-1 text-xs ${
              diffStyle === 'unified'
                ? 'bg-zinc-700 text-zinc-100'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Unified
          </button>
          <button
            type="button"
            onClick={() =>
              setThemeType((current) => (current === 'dark' ? 'light' : 'dark'))
            }
            className="rounded px-2 py-1 text-xs text-zinc-400 hover:text-zinc-200"
          >
            {themeType === 'dark' ? 'Light' : 'Dark'} theme
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-hidden">
          <CodeView
            ref={codeViewRef}
            items={items}
            options={options}
            onScroll={handleScroll}
            className="h-full"
            style={{ height: '100%' }}
          />
        </div>
      </div>
    )
  },
)
