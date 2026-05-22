import { describe, expect, it } from 'vitest'
import { parsePullRequestDiff } from '#/lib/diff/parse-pull-request-diff'
import { buildPullRequestReviewModel } from '#/lib/diff/build-review-model'

const SAMPLE_PATCH = `diff --git a/src/example.ts b/src/example.ts
index 1111111..2222222 100644
--- a/src/example.ts
+++ b/src/example.ts
@@ -1,3 +1,4 @@
 export function hello() {
-  return 'old'
+  return 'new'
+  return 'extra'
 }
diff --git a/src/removed.ts b/src/removed.ts
deleted file mode 100644
index 3333333..0000000
--- a/src/removed.ts
+++ /dev/null
@@ -1,2 +0,0 @@
-export const removed = true
-
diff --git a/src/added.ts b/src/added.ts
new file mode 100644
index 0000000..4444444
--- /dev/null
+++ b/src/added.ts
@@ -0,0 +1 @@
+export const added = true
`

describe('buildPullRequestReviewModel', () => {
  it('builds code view items and git status entries from a patch', () => {
    const parsed = parsePullRequestDiff(SAMPLE_PATCH)
    const model = buildPullRequestReviewModel(parsed)

    expect(model.fileEntries).toHaveLength(3)
    expect(model.codeViewItems).toHaveLength(3)
    expect(model.treePaths).toEqual([
      'src/example.ts',
      'src/removed.ts',
      'src/added.ts',
    ])
    expect(model.gitStatus).toEqual([
      { path: 'src/example.ts', status: 'modified' },
      { path: 'src/removed.ts', status: 'deleted' },
      { path: 'src/added.ts', status: 'added' },
    ])
  })
})
