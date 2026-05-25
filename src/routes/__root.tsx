import {
  HeadContent,
  Link,
  Scripts,
  ClientOnly,
  createRootRoute,
  Outlet,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { Settings } from 'lucide-react'

import { DynamicTabSync } from '#/components/DynamicTabSync'
import { TabBar } from '#/components/TabBar'
import { getTabCounts } from '#/server/counts'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'PR Diff Viewer',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  loader: async () => getTabCounts(),
  component: RootLayout,
})

function RootLayout() {
  const tabCounts = Route.useLoaderData()

  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body className="flex min-h-screen flex-col overflow-hidden bg-zinc-950 text-zinc-100 antialiased">
        <header className="flex shrink-0 items-center gap-2 border-b border-zinc-800 bg-zinc-950 pr-3">
          <TabBar
            myPrsCount={tabCounts.myPrs}
            reviewsCount={tabCounts.reviews}
          />
          <Link
            to="/settings"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-100"
            aria-label="Settings"
            activeProps={{ className: 'bg-zinc-900 text-zinc-100' }}
          >
            <Settings className="size-3.5" />
            <span className="hidden sm:inline">Settings</span>
          </Link>
        </header>
        <main className="min-h-0 flex-1 overflow-auto">
          <Outlet />
        </main>
        <ClientOnly>
          <DynamicTabSync />
        </ClientOnly>
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
