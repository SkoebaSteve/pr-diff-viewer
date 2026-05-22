import { useEffect, useMemo } from 'react'
import { FileTree, useFileTree } from '@pierre/trees/react'
import type { GitStatusEntry } from '@pierre/trees'

interface ChangedFilesTreeProps {
  paths: string[]
  gitStatus: GitStatusEntry[]
  activePath: string | null
  onFileSelect: (path: string) => void
}

export function ChangedFilesTree({
  paths,
  gitStatus,
  activePath,
  onFileSelect,
}: ChangedFilesTreeProps) {
  const fileTreeOptions = useMemo(
    () => ({
      paths,
      gitStatus,
      flattenEmptyDirectories: true,
      search: true,
      stickyFolders: true,
      density: 'compact' as const,
      initialExpansion: 'closed' as const,
      onSelectionChange: (selectedPaths: readonly string[]) => {
        const nextPath = selectedPaths.at(-1)
        if (nextPath) {
          onFileSelect(nextPath)
        }
      },
    }),
    [paths, gitStatus, onFileSelect],
  )

  const { model } = useFileTree(fileTreeOptions)

  useEffect(() => {
    if (activePath) {
      model.scrollToPath(activePath, { offset: 'nearest' })
    }
  }, [activePath, model])

  return (
    <div className="flex h-full min-h-0 flex-col border-r border-zinc-800 bg-zinc-950">
      <div className="border-b border-zinc-800 px-3 py-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
        Changed files ({paths.length})
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <FileTree
          model={model}
          className="h-full min-h-0"
          style={{ height: '100%', minHeight: 0 }}
        />
      </div>
    </div>
  )
}
