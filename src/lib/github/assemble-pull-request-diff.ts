export interface GitHubPullRequestFile {
  filename: string
  previous_filename?: string
  status: string
  patch?: string
}

export function assemblePullRequestDiff(
  files: GitHubPullRequestFile[],
): string {
  const chunks: string[] = []

  for (const file of files) {
    const chunk = assembleFileDiffChunk(file)
    if (chunk) {
      chunks.push(chunk)
    }
  }

  return chunks.join('\n')
}

function assembleFileDiffChunk(file: GitHubPullRequestFile): string | null {
  if (!file.patch || file.patch.trim().length === 0) {
    return null
  }

  const patch = file.patch.trimEnd()
  if (patch.startsWith('diff --git')) {
    return patch
  }

  const oldPath = file.previous_filename ?? file.filename
  const newPath = file.filename

  if (patch.startsWith('---')) {
    return `diff --git a/${oldPath} b/${newPath}\n${patch}`
  }

  const headerLines = [`diff --git a/${oldPath} b/${newPath}`]

  if (file.status === 'added') {
    headerLines.push('new file mode 100644', '--- /dev/null', `+++ b/${newPath}`)
  } else if (file.status === 'removed') {
    headerLines.push(
      'deleted file mode 100644',
      `--- a/${oldPath}`,
      '+++ /dev/null',
    )
  } else if (file.status === 'renamed' && file.previous_filename) {
    headerLines.push(
      `rename from ${file.previous_filename}`,
      `rename to ${file.filename}`,
      `--- a/${oldPath}`,
      `+++ b/${newPath}`,
    )
  } else {
    headerLines.push(`--- a/${oldPath}`, `+++ b/${newPath}`)
  }

  return `${headerLines.join('\n')}\n${patch}`
}
