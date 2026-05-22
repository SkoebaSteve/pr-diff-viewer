# PR Diff Viewer — Domain Glossary

## PR diff

The GitHub-style comparison between a pull request’s **base snapshot** and **head snapshot**. This is what reviewers read: changes the PR branch adds on top of the base commit GitHub chose for the PR, not a live comparison against current default-branch head.

## Base snapshot

The commit GitHub uses as the PR comparison base (`pull_request.base.sha`). The “before” side of the PR diff.

## Head snapshot

The tip of the PR branch (`pull_request.head.sha`). The “after” side of the PR diff.

## Review surface

The main UI: a **changed-files tree** beside one continuous **CodeView** scroll region showing every file diff in the PR.

## Changed-files tree

A file tree built only from paths in the PR diff. Used for navigation and git-style status badges (added, modified, deleted, renamed). Not a full repository browser.

## Raw PR diff

The unified diff text returned by GitHub for the pull request. The server proxies it; the browser parses it into render models.
