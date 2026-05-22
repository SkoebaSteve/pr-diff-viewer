import { describe, expect, it } from 'vitest'
import { assemblePullRequestDiff } from '#/lib/github/assemble-pull-request-diff'
import { parsePullRequestDiff } from '#/lib/diff/parse-pull-request-diff'

describe('parsePullRequestDiff with assembled GitHub files', () => {
  it('parses diffs assembled from per-file PR patches', () => {
    const raw = assemblePullRequestDiff([
      {
        filename: 'src/example.ts',
        status: 'modified',
        patch: `@@ -1,3 +1,4 @@
 export function hello() {
-  return 'old'
+  return 'new'
 }
`,
      },
    ])

    const parsed = parsePullRequestDiff(raw)

    expect(parsed.files).toHaveLength(1)
    expect(parsed.files[0]?.name).toBe('src/example.ts')
  })
})
