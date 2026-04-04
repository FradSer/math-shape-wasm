import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Math Curve Loaders</title>
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="min-h-screen px-4 py-10 sm:px-6">
      <div className="shell-surface mx-auto max-w-3xl p-6 sm:p-8">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.3em] text-mist/70">
          Runtime boundary
        </p>
        <h1 className="mt-3 text-balance text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          {message}
        </h1>
        <p className="mt-4 max-w-[58ch] text-pretty text-base leading-7 text-mist/82">{details}</p>
        {stack && (
          <pre className="code-surface mt-6 max-h-[50vh] overflow-auto p-4 sm:p-5">
            <code className="font-mono text-[0.82rem] leading-7 text-ink">{stack}</code>
          </pre>
        )}
      </div>
    </main>
  );
}
