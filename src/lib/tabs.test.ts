// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  closeTab,
  readTabs,
  resetTabsStoreForTests,
  tabHref,
  tabKey,
  upsertTab,
} from '#/lib/tabs'

describe('tabs store', () => {
  beforeEach(() => {
    window.localStorage.clear()
    resetTabsStoreForTests()
  })

  afterEach(() => {
    window.localStorage.clear()
    resetTabsStoreForTests()
  })

  it('upserts and reads a repo tab', () => {
    upsertTab({ kind: 'repo', owner: 'acme', repo: 'budgy' })

    expect(readTabs()).toHaveLength(1)
    expect(readTabs()[0]).toMatchObject({
      kind: 'repo',
      owner: 'acme',
      repo: 'budgy',
    })
  })

  it('moves duplicate tabs to the front', () => {
    upsertTab({ kind: 'repo', owner: 'acme', repo: 'a' })
    upsertTab({ kind: 'repo', owner: 'acme', repo: 'b' })
    upsertTab({ kind: 'repo', owner: 'acme', repo: 'a' })

    expect(readTabs()).toHaveLength(2)
    expect(readTabs()[0]).toMatchObject({ kind: 'repo', repo: 'a' })
  })

  it('closes a tab by key', () => {
    upsertTab({ kind: 'pr', owner: 'acme', repo: 'budgy', number: 1, title: 'Fix' })

    const key = tabKey({
      kind: 'pr',
      owner: 'acme',
      repo: 'budgy',
      number: 1,
      title: 'Fix',
      openedAt: 0,
    })

    closeTab(key)
    expect(readTabs()).toHaveLength(0)
  })

  it('builds hrefs for repo and pr tabs', () => {
    expect(
      tabHref({ kind: 'repo', owner: 'acme', repo: 'budgy', openedAt: 0 }),
    ).toBe('/repos/acme/budgy')

    expect(
      tabHref({
        kind: 'pr',
        owner: 'acme',
        repo: 'budgy',
        number: 42,
        title: 'Fix',
        openedAt: 0,
      }),
    ).toBe('/acme/budgy/pull/42')
  })
})
