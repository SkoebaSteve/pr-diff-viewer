import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { useSyncExternalStore } from 'react'
import {
  Home,
  GitPullRequest,
  ListChecks,
  FolderGit2,
  GitPullRequestArrow,
  Folder,
  X,
} from 'lucide-react'
import {
  closeTab,
  getServerTabsSnapshot,
  getTabsSnapshot,
  subscribeTabs,
  tabHref,
  tabKey,
  tabLabel,
  type DynamicTab,
} from '#/lib/tabs'

interface TabBarProps {
  myPrsCount: number | null
  reviewsCount: number | null
}

const FIXED_TABS = [
  { id: 'overview', label: 'Overview', href: '/', icon: Home },
  { id: 'repos', label: 'Repos', href: '/repos', icon: FolderGit2 },
  {
    id: 'pulls',
    label: 'Pull requests',
    href: '/pulls',
    icon: GitPullRequest,
    countKey: 'myPrs' as const,
  },
  {
    id: 'reviews',
    label: 'Reviews',
    href: '/reviews',
    icon: ListChecks,
    countKey: 'reviews' as const,
  },
] as const

export function TabBar({ myPrsCount, reviewsCount }: TabBarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const dynamicTabs = useSyncExternalStore(
    subscribeTabs,
    getTabsSnapshot,
    getServerTabsSnapshot,
  )

  const counts = {
    myPrs: myPrsCount,
    reviews: reviewsCount,
  }

  function isFixedTabActive(href: string): boolean {
    if (href === '/') {
      return location.pathname === '/'
    }

    return location.pathname === href
  }

  function isDynamicTabActive(tab: DynamicTab): boolean {
    return location.pathname === tabHref(tab)
  }

  function handleCloseTab(event: React.MouseEvent, tab: DynamicTab) {
    event.preventDefault()
    event.stopPropagation()

    const key = tabKey(tab)
    const wasActive = isDynamicTabActive(tab)
    const tabs = getTabsSnapshot()
    const index = tabs.findIndex((entry) => tabKey(entry) === key)

    closeTab(key)

    if (!wasActive) {
      return
    }

    const neighbor = tabs[index - 1] ?? tabs[index + 1] ?? null
    void navigate({ to: neighbor ? tabHref(neighbor) : '/' })
  }

  return (
    <nav
      className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-2 py-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="Workspace tabs"
    >
      {FIXED_TABS.map((tab) => {
        const Icon = tab.icon
        const active = isFixedTabActive(tab.href)
        const count =
          'countKey' in tab && tab.countKey ? counts[tab.countKey] : null

        return (
          <Link
            key={tab.id}
            to={tab.href}
            className={tabClass(active)}
            activeOptions={{ exact: tab.href === '/' }}
          >
            <Icon className="size-3.5 shrink-0 opacity-80" aria-hidden />
            <span className="whitespace-nowrap">{tab.label}</span>
            {count != null ? (
              <span
                className={`ml-0.5 rounded-full px-1.5 py-0 text-[10px] tabular-nums leading-4 ${
                  active
                    ? 'bg-zinc-700 text-zinc-200'
                    : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {count}
              </span>
            ) : null}
          </Link>
        )
      })}

      {dynamicTabs.length > 0 ? (
        <span className="mx-1 h-4 w-px shrink-0 bg-zinc-800" aria-hidden />
      ) : null}

      {dynamicTabs.map((tab) => {
        const active = isDynamicTabActive(tab)
        const TabIcon = tab.kind === 'pr' ? GitPullRequestArrow : Folder

        return (
          <div
            key={tabKey(tab)}
            className={`${tabClass(active)} group/tab pr-1`}
          >
            <Link
              to={tabHref(tab)}
              className="flex min-w-0 items-center gap-1.5"
              title={tabLabel(tab)}
            >
              <TabIcon className="size-3.5 shrink-0 opacity-80" aria-hidden />
              <span className="max-w-[14rem] truncate">{tabLabel(tab)}</span>
            </Link>
            <button
              type="button"
              onClick={(event) => handleCloseTab(event, tab)}
              className="ml-0.5 flex size-5 shrink-0 items-center justify-center rounded text-zinc-500 transition hover:bg-zinc-700/70 hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
              aria-label={`Close ${tabLabel(tab)}`}
            >
              <X className="size-3" aria-hidden />
            </button>
          </div>
        )
      })}
    </nav>
  )
}

function tabClass(active: boolean): string {
  const base =
    'inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition'

  if (active) {
    return `${base} bg-zinc-900 text-zinc-100`
  }

  return `${base} text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100`
}
