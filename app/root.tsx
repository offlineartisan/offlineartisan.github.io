import globalFontsStyles from './kit/theme/global-fonts.css?url';
import globalStyles from './kit/theme/global.css?url';
import limboStyles from './kit/theme/limbo.css?url';

import * as React from 'react';
import {
  Outlet,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useRouteError,
  isRouteErrorResponse,
} from 'react-router';

import errorStyles from '~/kit/error-page.module.css';
import chromeStyles from '~/components/SiteChrome.module.css';
import {SiteChrome} from '~/components/SiteChrome';
import {ArtistFooter} from '~/components/ArtistFooter';
import {LimboMosh} from '~/components/LimboMosh';
import {MoshTuner} from '~/components/MoshTuner';
import {useT} from '~/lib/i18n';
import {useSite} from '~/lib/site';
import {WysiwygProvider} from '~/lib/wysiwyg/context';

const WysiwygDock = import.meta.env.DEV
  ? React.lazy(() => import('~/components/wysiwyg/WysiwygDock'))
  : null;

export function links() {
  return [
    {
      rel: 'preconnect',
      href: 'https://intdev-global.s3.us-west-2.amazonaws.com',
      crossOrigin: 'anonymous',
    },
    {
      rel: 'preload',
      as: 'font',
      href: 'https://intdev-global.s3.us-west-2.amazonaws.com/public/internet-dev/332a2ce1-beb6-41bc-a5ef-bf12528e9d1d.woff2',
      type: 'font/woff2',
      crossOrigin: 'anonymous',
    },
  ];
}

export function Layout({children}: {children?: React.ReactNode}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        {/* The teal of the chrome bar, so a phone's browser bar joins it. */}
        <meta name="theme-color" content="#1f7a68" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="shortcut icon" href="/favicon.ico" />
        {/*NOTE: Order matters: fonts, then the shared token base, then the
        theme that overrides the --theme-* roles.*/}
        <link rel="stylesheet" href={globalFontsStyles} />
        <link rel="stylesheet" href={globalStyles} />
        <link rel="stylesheet" href={limboStyles} />
        <Meta />
        <Links />
      </head>
      {/* Theme and typeface are both the body class. No runtime machinery, no
          flash of the wrong theme. */}
      <body className="theme-limbo font-use-julia-mono">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const shell = (
    <>
      <LimboMosh />
      <MoshTuner />
      <SiteChrome />
      <Outlet />
      <ArtistFooter />
      {import.meta.env.DEV && WysiwygDock ? (
        <React.Suspense fallback={null}>
          <WysiwygDock />
        </React.Suspense>
      ) : null}
    </>
  );

  if (import.meta.env.DEV) {
    return <WysiwygProvider>{shell}</WysiwygProvider>;
  }

  return shell;
}

/**
 * A 404 is a fact, a 5xx is a fault. Prerendered as /404.html, which GitHub
 * Pages serves for every path it has no file for.
 *
 * The wordmark only: `SiteChrome` uses router hooks that are not safe in a
 * boundary that may render before the router has a match.
 */
export function ErrorBoundary() {
  const t = useT();
  const site = useSite();
  const error = useRouteError();
  let errorMessage = t('common.errors.unknown');
  let errorStatus = 500;

  if (isRouteErrorResponse(error)) {
    errorStatus = error.status;
    errorMessage = error.status === 404 ? '' : String(error.data ?? '');
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  const notFound = errorStatus === 404;

  return (
    <div className={errorStyles.root}>
      <header className={chromeStyles.root}>
        <a className={chromeStyles.wordmark} href="/">
          {site.wordmark}
        </a>
      </header>
      <main className={errorStyles.main} id="content">
        <h1
          className={`${errorStyles.title} ${
            notFound ? errorStyles.titleNotFound : errorStyles.titleFault
          }`}
        >
          {notFound ? t('common.errors.notFoundTitle') : t('common.errors.faultTitle')}{' '}
          {errorStatus}
        </h1>
        {errorMessage ? <p className={errorStyles.message}>{errorMessage}</p> : null}
        <a className={errorStyles.back} href="/">
          <span aria-hidden="true">⭠</span> {t('common.actionsNav.backHome')}
        </a>
      </main>
    </div>
  );
}
