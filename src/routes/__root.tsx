import { HeadContent, Link, Scripts, createRootRoute, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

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
  component: RootLayout,
})

function RootLayout() {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body className="flex min-h-screen flex-col overflow-hidden bg-zinc-950 text-zinc-100 antialiased">
        <header className="flex shrink-0 items-center justify-between border-b border-zinc-800 px-6 py-3">
          <Link to="/" className="text-sm font-semibold tracking-wide text-zinc-100">
            PR Diff Viewer
          </Link>
          <Link
            to="/settings"
            className="text-sm text-zinc-400 transition hover:text-zinc-200"
          >
            Settings
          </Link>
        </header>
        <main className="min-h-0 flex-1">
          <Outlet />
        </main>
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
