# PR Diff Viewer

Standalone TanStack Start app for reviewing GitHub pull request diffs with [@pierre/diffs](https://diffs.com) `CodeView` and [@pierre/trees](https://trees.software) changed-files navigation.

## Features (v1)

- Paste or route to a GitHub PR (`/owner/repo/pull/123`)
- GitHub-style PR diff (`base snapshot` → `head snapshot`)
- Fine-grained PAT stored in the OS keychain (local)
- Changed-files tree with git status badges
- Continuous virtualized diff surface (split/unified toggle)
- Read-only: no GitHub review comments or mutations

## Setup

```bash
pnpm install
pnpm rebuild keytar   # if keychain access fails on first install
pnpm dev
```

Open http://localhost:3000, add a fine-grained PAT under **Settings**, then open a PR URL.

**Fine-grained PAT** — create at [github.com/settings/personal-access-tokens](https://github.com/settings/personal-access-tokens) (see in-app **Settings** for the full checklist):

- **Resource owner**: the org (e.g. `qonto-private`), not your personal user
- **Repository access**: Only select repositories → include `qonto-web` (and any other repos you review)
- **Pull requests**: Read
- **Contents**: Read (required — without this, GitHub omits `patch` text and diffs stay empty)
- **Metadata**: Read (required by GitHub)
- **Issues**: Read (recommended — home page “awaiting your review” list)
- Authorize the token for org SSO if prompted

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start dev server on port 3000 |
| `pnpm build` | Production build |
| `pnpm test` | Run unit tests |

## Architecture

See [CONTEXT.md](./CONTEXT.md) for domain terms.

- **Server**: `createServerFn` proxies GitHub API + diff media; PAT only on server via keytar
- **Client**: parses raw unified diff with `@pierre/diffs`, renders review UI

## Validation checklist

Automated:

- `pnpm test` — PR URL parsing and patch → review model mapping (added/modified/deleted)

Manual (with a configured PAT):

1. **Small PR** — few files, split/unified toggle works
2. **Large PR** — scroll stays responsive; tree navigation jumps to files
3. **Rename/delete/add** — git status badges match file change types
4. **Private repo PR** — metadata + diff load for a repo the PAT can read

If `pnpm dev` fails on keytar, run `pnpm rebuild keytar` once.
