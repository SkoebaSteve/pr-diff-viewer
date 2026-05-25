const STORAGE_KEY = 'pr-diff-viewer:tabs:v1'

export type DynamicTab =
  | { kind: 'repo'; owner: string; repo: string; openedAt: number }
  | {
      kind: 'pr'
      owner: string
      repo: string
      number: number
      title: string
      openedAt: number
    }

type TabListener = () => void

const listeners = new Set<TabListener>()

/** Stable empty snapshot for SSR and useSyncExternalStore server snapshot. */
const EMPTY_TABS: DynamicTab[] = []

let tabsSnapshot: DynamicTab[] = EMPTY_TABS
let initialized = false

export function tabKey(tab: DynamicTab): string {
  if (tab.kind === 'repo') {
    return `repo:${tab.owner}/${tab.repo}`
  }

  return `pr:${tab.owner}/${tab.repo}#${tab.number}`
}

export function tabHref(tab: DynamicTab): string {
  if (tab.kind === 'repo') {
    return `/repos/${tab.owner}/${tab.repo}`
  }

  return `/${tab.owner}/${tab.repo}/pull/${tab.number}`
}

export function tabLabel(tab: DynamicTab): string {
  if (tab.kind === 'repo') {
    return `${tab.owner}/${tab.repo}`
  }

  return tab.title
}

/** Cached snapshot for useSyncExternalStore — same reference until tabs change. */
export function getTabsSnapshot(): DynamicTab[] {
  ensureInitialized()
  return tabsSnapshot
}

/** SSR snapshot — must be referentially stable across calls. */
export function getServerTabsSnapshot(): DynamicTab[] {
  return EMPTY_TABS
}

export function readTabs(): DynamicTab[] {
  return getTabsSnapshot()
}

export function upsertTab(tab: Omit<DynamicTab, 'openedAt'>): void {
  if (typeof window === 'undefined') {
    return
  }

  ensureInitialized()

  const nextTab: DynamicTab = {
    ...tab,
    openedAt: Date.now(),
  } as DynamicTab

  const key = tabKey(nextTab)
  const withoutDuplicate = tabsSnapshot.filter((entry) => tabKey(entry) !== key)

  if (
    withoutDuplicate.length === tabsSnapshot.length &&
    tabsSnapshot[0] &&
    tabKey(tabsSnapshot[0]) === key &&
    tabContentEquals(tabsSnapshot[0], nextTab)
  ) {
    return
  }

  writeTabs([nextTab, ...withoutDuplicate])
}

export function closeTab(key: string): void {
  if (typeof window === 'undefined') {
    return
  }

  ensureInitialized()

  const next = tabsSnapshot.filter((entry) => tabKey(entry) !== key)
  if (next.length === tabsSnapshot.length) {
    return
  }

  writeTabs(next)
}

export function subscribeTabs(listener: TabListener): () => void {
  ensureInitialized()
  listeners.add(listener)

  if (typeof window !== 'undefined') {
    function handleStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY) {
        refreshFromStorage()
        listener()
      }
    }

    window.addEventListener('storage', handleStorage)

    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', handleStorage)
    }
  }

  return () => {
    listeners.delete(listener)
  }
}

function ensureInitialized(): void {
  if (typeof window === 'undefined' || initialized) {
    return
  }

  initialized = true
  refreshFromStorage()
}

/** Resets in-memory tab state between tests. */
export function resetTabsStoreForTests(): void {
  initialized = false
  tabsSnapshot = EMPTY_TABS
}

function refreshFromStorage(): void {
  tabsSnapshot = parseTabsFromStorage()
}

function parseTabsFromStorage(): DynamicTab[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return EMPTY_TABS
    }

    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) {
      return EMPTY_TABS
    }

    const tabs = parsed.filter(isDynamicTab)
    return tabs.length > 0 ? tabs : EMPTY_TABS
  } catch {
    return EMPTY_TABS
  }
}

function writeTabs(tabs: DynamicTab[]): void {
  tabsSnapshot = tabs.length > 0 ? tabs : EMPTY_TABS
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tabsSnapshot))
  notifyListeners()
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener()
  }
}

function tabContentEquals(a: DynamicTab, b: DynamicTab): boolean {
  if (tabKey(a) !== tabKey(b)) {
    return false
  }

  if (a.kind === 'repo' && b.kind === 'repo') {
    return a.owner === b.owner && a.repo === b.repo
  }

  if (a.kind === 'pr' && b.kind === 'pr') {
    return (
      a.owner === b.owner &&
      a.repo === b.repo &&
      a.number === b.number &&
      a.title === b.title
    )
  }

  return false
}

function isDynamicTab(value: unknown): value is DynamicTab {
  if (typeof value !== 'object' || value == null) {
    return false
  }

  const tab = value as Record<string, unknown>

  if (tab.kind === 'repo') {
    return (
      typeof tab.owner === 'string' &&
      typeof tab.repo === 'string' &&
      typeof tab.openedAt === 'number'
    )
  }

  if (tab.kind === 'pr') {
    return (
      typeof tab.owner === 'string' &&
      typeof tab.repo === 'string' &&
      typeof tab.number === 'number' &&
      typeof tab.title === 'string' &&
      typeof tab.openedAt === 'number'
    )
  }

  return false
}
