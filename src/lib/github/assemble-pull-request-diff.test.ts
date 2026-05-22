import { describe, expect, it } from 'vitest'
import { assemblePullRequestDiff } from '#/lib/github/assemble-pull-request-diff'

describe('assemblePullRequestDiff', () => {
  it('wraps patch hunks in git diff headers', () => {
    const raw = assemblePullRequestDiff([
      {
        filename: 'src/example.ts',
        status: 'modified',
        patch: '@@ -1,3 +1,4 @@\n export function hello() {\n-  return 1\n+  return 2\n }',
      },
    ])

    expect(raw).toContain('diff --git a/src/example.ts b/src/example.ts')
    expect(raw).toContain('--- a/src/example.ts')
    expect(raw).toContain('+++ b/src/example.ts')
    expect(raw).toContain('@@ -1,3 +1,4 @@')
  })

  it('skips files without a patch', () => {
    const raw = assemblePullRequestDiff([
      {
        filename: 'large.bin',
        status: 'modified',
      },
      {
        filename: 'src/added.ts',
        status: 'added',
        patch: '@@ -0,0 +1 @@\n+export const x = 1\n',
      },
    ])

    expect(raw).not.toContain('large.bin')
    expect(raw).toContain('src/added.ts')
  })
})
