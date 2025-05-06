import {
  href,
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  type LinkProps,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import { Toaster } from "./components/ui/sonner";
import { TOAST_DURATION } from "./utils/constants";
import Navbar from "./components/Navbar";
import { getUserData } from "./services/auth.server";
import Heading1 from "./components/Heading1";
import { Button } from "./components/ui/button";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUserData(request);
  if (user) {
    return user;
  } else return { error: "no user" };
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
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

export default function App({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <Navbar userData={loaderData}></Navbar>
      <Outlet />
      <Toaster
        richColors
        closeButton
        expand={true}
        visibleToasts={5}
        theme="light"
        position="top-center"
        toastOptions={{ duration: TOAST_DURATION }}
      />
    </>
  );
}

/* ErrorBoundary ================================================== */

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;
  let callToAction = <CallToAction to={href("/")}>Go back home</CallToAction>;

  if (isRouteErrorResponse(error)) {
    message = error.statusText ?? error.status ?? message;
    if (error.data) {
      details = error.data;
    }
    if (error.statusText === "Company not found") {
      callToAction = (
        <CallToAction to={href("/companies")}>
          Search for other companies
        </CallToAction>
      );
    } else if (error.statusText === "Candidate not found") {
      callToAction = (
        <CallToAction to={href("/")}>Search for other candidates</CallToAction>
      );
    } else if (error.statusText === "Unauthorized") {
      callToAction = <CallToAction to={href("/signin")}>Sign in</CallToAction>;
    } else if (error.statusText === "Forbidden") {
      callToAction = <CallToAction to={href("/signin")}>Sign in</CallToAction>;
    }
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="mx-auto max-w-6xl p-4 pt-16">
      <Heading1 title={message} />
      <p>{details}</p>
      {callToAction}
      {stack && (
        <pre className="mt-4 w-full overflow-x-auto rounded border border-red-500 bg-red-50 p-4 text-sm text-red-500">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}

/**
 * Renders a call-to-action button wrapped around a Link.
 *
 * @param props - The component props
 * @param props.to - The destination URL for the Link; defaults to "/"
 * @param props.children - The content to render inside the Link
 * @returns A Button component that wraps a Link component
 *
 * @example
 * ```tsx
 * <CallToAction to="/signup">Get Started</CallToAction>
 * ```
 */
function CallToAction({
  to = "/",
  children,
}: {
  to: LinkProps["to"];
  children: React.ReactNode;
}) {
  return (
    <div className="mt-4">
      <Button asChild>
        <Link to={to}>{children}</Link>
      </Button>
    </div>
  );
}
