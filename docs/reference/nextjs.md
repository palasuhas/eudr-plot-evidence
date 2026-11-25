# Next.js 16.4.6 docs index, pinned

**Purpose.** Next.js changes between versions faster than most examples on the web, and code written
from memory drifts toward older versions. This file points at the documentation that ships inside the
installed `next` package, so anyone working here reads the page that matches the code before
writing App Router code.

Titles and descriptions are adapted from Next.js documentation, © 2025 Vercel, Inc., under the [MIT licence](../../public/licenses/nextjs-MIT.txt).

**Summary.**

- Built on 2026-11-06 from `node_modules/next/dist/docs/` of Next.js 16.4.3, and brought to 16.4.6,
  the version in `package.json`, on 2026-11-17 (plan 4, task 27). Rebuild it when `next` is upgraded.
- Find the topic below and open its page. The same page lives on nextjs.org under the path with the
  number prefixes and the `.md` removed, for example `01-app/01-getting-started/08-caching.md` is
  `https://nextjs.org/docs/app/getting-started/caching`.
- `AGENTS.md` at the repo root says the same: read the bundled guide before writing code. The rule
  is in `CLAUDE.md` under *Code shape and sources*.
- The links work after `npm install`; `node_modules/` is not in the repo.

## The index

The App Router sections only, because this project uses the App Router. Pages Router docs sit beside
them in `node_modules/next/dist/docs/02-pages/`.

### Getting started

- [Installation](../../node_modules/next/dist/docs/01-app/01-getting-started/01-installation.md): Learn how to create a new Next.js application with the `create-next-app` CLI, and set up TypeScript, ESLint, and Module Path Aliases.
- [Project structure and organization](../../node_modules/next/dist/docs/01-app/01-getting-started/02-project-structure.md): Learn the folder and file conventions in Next.js, and how to organize your project.
- [Layouts and Pages](../../node_modules/next/dist/docs/01-app/01-getting-started/03-layouts-and-pages.md): Learn how to create your first pages and layouts, and link between them with the Link component.
- [Linking and Navigating](../../node_modules/next/dist/docs/01-app/01-getting-started/04-linking-and-navigating.md): Learn how the built-in navigation optimizations work, including prefetching, prerendering, and client-side navigation, and how to optimize navigation for dynamic routes and slow networks.
- [Server and Client Components](../../node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md): Learn how you can use React Server and Client Components to render parts of your application on the server or the client.
- [Fetching Data](../../node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md): Learn how to fetch data and stream content that depends on data.
- [Mutating Data](../../node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md): Learn how to mutate data using Server Functions and Server Actions in Next.js.
- [Caching](../../node_modules/next/dist/docs/01-app/01-getting-started/08-caching.md): Learn how to cache data and UI in Next.js
- [Revalidating](../../node_modules/next/dist/docs/01-app/01-getting-started/09-revalidating.md): Learn how to revalidate cached data using time-based and on-demand strategies.
- [Error Handling](../../node_modules/next/dist/docs/01-app/01-getting-started/10-error-handling.md): Learn how to display expected errors and handle uncaught exceptions.
- [CSS](../../node_modules/next/dist/docs/01-app/01-getting-started/11-css.md): Learn about the different ways to add CSS to your application, including Tailwind CSS, CSS Modules, Global CSS, and more.
- [Image Optimization](../../node_modules/next/dist/docs/01-app/01-getting-started/12-images.md): Learn how to optimize images in Next.js
- [Font Optimization](../../node_modules/next/dist/docs/01-app/01-getting-started/13-fonts.md): Learn how to optimize fonts in Next.js
- [Metadata and OG images](../../node_modules/next/dist/docs/01-app/01-getting-started/14-metadata-and-og-images.md): Learn how to add metadata to your pages and create dynamic OG images.
- [Route Handlers](../../node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md): Create custom request handlers with Next.js Route Handlers using the Web Request and Response APIs.
- [Proxy](../../node_modules/next/dist/docs/01-app/01-getting-started/16-proxy.md): Use Next.js Proxy to rewrite, redirect, modify headers, or respond directly before a request completes.
- [Deploying](../../node_modules/next/dist/docs/01-app/01-getting-started/17-deploying.md): Learn how to deploy your Next.js application.
- [Upgrading](../../node_modules/next/dist/docs/01-app/01-getting-started/18-upgrading.md): Learn how to upgrade your Next.js application to the latest version or canary.

### Guides

- [Adopting Partial Prefetching](../../node_modules/next/dist/docs/01-app/02-guides/adopting-partial-prefetching.md)
- [How Next.js supports AI coding agents](../../node_modules/next/dist/docs/01-app/02-guides/ai-agents.md)
- [How to add analytics to your Next.js application](../../node_modules/next/dist/docs/01-app/02-guides/analytics.md)
- [How to implement authentication with Cache Components](../../node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md)
- [How to implement authentication in Next.js](../../node_modules/next/dist/docs/01-app/02-guides/authentication.md)
- [How to use Next.js as a backend for your frontend](../../node_modules/next/dist/docs/01-app/02-guides/backend-for-frontend.md)
- [Building your application](../../node_modules/next/dist/docs/01-app/02-guides/building.md)
- [Caching and Revalidating (Previous Model)](../../node_modules/next/dist/docs/01-app/02-guides/caching-without-cache-components.md)
- [Using a CDN with Next.js](../../node_modules/next/dist/docs/01-app/02-guides/cdn-caching.md)
- [How to configure Continuous Integration (CI) build caching](../../node_modules/next/dist/docs/01-app/02-guides/ci-build-caching.md)
- [Client-side data fetching](../../node_modules/next/dist/docs/01-app/02-guides/client-side-data-fetching/index.md)
- [How to fetch client-side data with SWR](../../node_modules/next/dist/docs/01-app/02-guides/client-side-data-fetching/swr.md)
- [How to fetch client-side data with TanStack Query](../../node_modules/next/dist/docs/01-app/02-guides/client-side-data-fetching/tanstack-query.md)
- [How to set a Content Security Policy (CSP) for your Next.js application](../../node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md)
- [How to use CSS-in-JS libraries](../../node_modules/next/dist/docs/01-app/02-guides/css-in-js.md)
- [How to set up a custom server in Next.js](../../node_modules/next/dist/docs/01-app/02-guides/custom-server.md)
- [How to think about data security in Next.js](../../node_modules/next/dist/docs/01-app/02-guides/data-security.md)
- [How to use debugging tools with Next.js](../../node_modules/next/dist/docs/01-app/02-guides/debugging.md)
- [Deploying Next.js to different platforms](../../node_modules/next/dist/docs/01-app/02-guides/deploying-to-platforms.md)
- [How to preview content with Draft Mode in Next.js](../../node_modules/next/dist/docs/01-app/02-guides/draft-mode.md)
- [How to use environment variables in Next.js](../../node_modules/next/dist/docs/01-app/02-guides/environment-variables.md)
- [How to create forms with Server Actions](../../node_modules/next/dist/docs/01-app/02-guides/forms.md)
- [How revalidation works in Next.js](../../node_modules/next/dist/docs/01-app/02-guides/how-revalidation-works.md)
- [Incremental Static Regeneration with Cache Components](../../node_modules/next/dist/docs/01-app/02-guides/incremental-static-regeneration-cache-components.md)
- [How to implement Incremental Static Regeneration (ISR)](../../node_modules/next/dist/docs/01-app/02-guides/incremental-static-regeneration.md)
- [Guides](../../node_modules/next/dist/docs/01-app/02-guides/index.md)
- [Ensuring instant navigations](../../node_modules/next/dist/docs/01-app/02-guides/instant-navigation.md)
- [How to set up instrumentation](../../node_modules/next/dist/docs/01-app/02-guides/instrumentation.md)
- [Building interactive apps](../../node_modules/next/dist/docs/01-app/02-guides/interactive-apps.md)
- [Internationalization](../../node_modules/next/dist/docs/01-app/02-guides/internationalization.md)
- [How to implement JSON-LD in your Next.js application](../../node_modules/next/dist/docs/01-app/02-guides/json-ld.md)
- [Keeping pages static](../../node_modules/next/dist/docs/01-app/02-guides/keeping-pages-static.md)
- [How to lazy load Client Components and libraries](../../node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md)
- [How to optimize your local development environment](../../node_modules/next/dist/docs/01-app/02-guides/local-development.md)
- [Connecting coding agents to the Next.js MCP server](../../node_modules/next/dist/docs/01-app/02-guides/mcp.md)
- [How to use markdown and MDX in Next.js](../../node_modules/next/dist/docs/01-app/02-guides/mdx.md)
- [How to optimize memory usage](../../node_modules/next/dist/docs/01-app/02-guides/memory-usage.md)
- [How to migrate from Pages to the App Router](../../node_modules/next/dist/docs/01-app/02-guides/migrating/app-router-migration.md)
- [How to migrate from Create React App to Next.js](../../node_modules/next/dist/docs/01-app/02-guides/migrating/from-create-react-app.md)
- [How to migrate from Vite to Next.js](../../node_modules/next/dist/docs/01-app/02-guides/migrating/from-vite.md)
- [Migrating](../../node_modules/next/dist/docs/01-app/02-guides/migrating/index.md)
- [Migrating to Cache Components](../../node_modules/next/dist/docs/01-app/02-guides/migrating-to-cache-components.md)
- [How to build multi-tenant apps in Next.js](../../node_modules/next/dist/docs/01-app/02-guides/multi-tenant.md)
- [How to build micro-frontends using multi-zones and Next.js](../../node_modules/next/dist/docs/01-app/02-guides/multi-zones.md)
- [Handling connectivity drops](../../node_modules/next/dist/docs/01-app/02-guides/offline-support.md)
- [How to set up instrumentation with OpenTelemetry](../../node_modules/next/dist/docs/01-app/02-guides/open-telemetry.md)
- [Optimizing prefetching](../../node_modules/next/dist/docs/01-app/02-guides/optimizing-prefetching.md)
- [Optimizing the static shell](../../node_modules/next/dist/docs/01-app/02-guides/optimizing-the-static-shell.md)
- [Optimizing package bundling](../../node_modules/next/dist/docs/01-app/02-guides/package-bundling.md)
- [Implementing Partial Prerendering on your platform](../../node_modules/next/dist/docs/01-app/02-guides/ppr-platform-guide.md)
- [Prefetching](../../node_modules/next/dist/docs/01-app/02-guides/prefetching.md)
- [How Next.js preserves UI state with Activity](../../node_modules/next/dist/docs/01-app/02-guides/preserving-ui-state.md)
- [How to prevent flash before hydration](../../node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md)
- [How to optimize your Next.js application for production](../../node_modules/next/dist/docs/01-app/02-guides/production-checklist.md)
- [How to build a Progressive Web Application (PWA) with Next.js](../../node_modules/next/dist/docs/01-app/02-guides/progressive-web-apps.md)
- [Building public pages](../../node_modules/next/dist/docs/01-app/02-guides/public-static-pages.md)
- [How to handle redirects in Next.js](../../node_modules/next/dist/docs/01-app/02-guides/redirecting.md)
- [Next.js Rendering Philosophy](../../node_modules/next/dist/docs/01-app/02-guides/rendering-philosophy.md)
- [How to use Sass](../../node_modules/next/dist/docs/01-app/02-guides/sass.md)
- [How to load and optimize scripts](../../node_modules/next/dist/docs/01-app/02-guides/scripts.md)
- [How to self-host your Next.js application](../../node_modules/next/dist/docs/01-app/02-guides/self-hosting.md)
- [Server Actions and Mutations](../../node_modules/next/dist/docs/01-app/02-guides/server-actions.md)
- [The Server and Client Boundary](../../node_modules/next/dist/docs/01-app/02-guides/server-and-client-boundary.md)
- [How to build single-page applications with Next.js](../../node_modules/next/dist/docs/01-app/02-guides/single-page-applications.md)
- [How to create a static export of your Next.js application](../../node_modules/next/dist/docs/01-app/02-guides/static-exports.md)
- [Streaming](../../node_modules/next/dist/docs/01-app/02-guides/streaming.md)
- [How to install Tailwind CSS v3 in your Next.js application](../../node_modules/next/dist/docs/01-app/02-guides/tailwind-v3-css.md)
- [How to set up Cypress with Next.js](../../node_modules/next/dist/docs/01-app/02-guides/testing/cypress.md)
- [Testing](../../node_modules/next/dist/docs/01-app/02-guides/testing/index.md)
- [How to set up Jest with Next.js](../../node_modules/next/dist/docs/01-app/02-guides/testing/jest.md)
- [How to set up Playwright with Next.js](../../node_modules/next/dist/docs/01-app/02-guides/testing/playwright.md)
- [How to set up Vitest with Next.js](../../node_modules/next/dist/docs/01-app/02-guides/testing/vitest.md)
- [How to optimize third-party libraries](../../node_modules/next/dist/docs/01-app/02-guides/third-party-libraries.md)
- [Upgrade with a coding agent](../../node_modules/next/dist/docs/01-app/02-guides/upgrading/agent-upgrade.md)
- [Codemods](../../node_modules/next/dist/docs/01-app/02-guides/upgrading/codemods.md)
- [Upgrade Guides](../../node_modules/next/dist/docs/01-app/02-guides/upgrading/index.md)
- [How to upgrade to version 14](../../node_modules/next/dist/docs/01-app/02-guides/upgrading/version-14.md)
- [How to upgrade to version 15](../../node_modules/next/dist/docs/01-app/02-guides/upgrading/version-15.md)
- [How to upgrade to version 16](../../node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md)
- [How to use and optimize videos](../../node_modules/next/dist/docs/01-app/02-guides/videos.md)
- [Designing view transitions](../../node_modules/next/dist/docs/01-app/02-guides/view-transitions.md)

### Directives

- [Directives](../../node_modules/next/dist/docs/01-app/03-api-reference/01-directives/index.md)
- [use cache: private](../../node_modules/next/dist/docs/01-app/03-api-reference/01-directives/use-cache-private.md)
- [use cache: remote](../../node_modules/next/dist/docs/01-app/03-api-reference/01-directives/use-cache-remote.md)
- [use cache](../../node_modules/next/dist/docs/01-app/03-api-reference/01-directives/use-cache.md)
- [use client](../../node_modules/next/dist/docs/01-app/03-api-reference/01-directives/use-client.md)
- [use server](../../node_modules/next/dist/docs/01-app/03-api-reference/01-directives/use-server.md)

### Components

- [Font Module](../../node_modules/next/dist/docs/01-app/03-api-reference/02-components/font.md)
- [Form Component](../../node_modules/next/dist/docs/01-app/03-api-reference/02-components/form.md)
- [Image Component](../../node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md)
- [Components](../../node_modules/next/dist/docs/01-app/03-api-reference/02-components/index.md)
- [Link Component](../../node_modules/next/dist/docs/01-app/03-api-reference/02-components/link.md)
- [Script Component](../../node_modules/next/dist/docs/01-app/03-api-reference/02-components/script.md)

### File conventions

- [favicon, icon, and apple-icon](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/app-icons.md)
- [Metadata Files API Reference](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/index.md)
- [manifest.json](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/manifest.md)
- [opengraph-image and twitter-image](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md)
- [robots.txt](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/robots.md)
- [sitemap.xml](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/sitemap.md)
- [dynamicParams](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/dynamicParams.md)
- [ensureStatic](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/ensureStatic.md)
- [Route Segment Config](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/index.md)
- [instant](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/instant.md)
- [maxDuration](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/maxDuration.md)
- [preferredRegion (deprecated)](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/preferredRegion.md)
- [prefetch](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/prefetch.md)
- [runtime](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/runtime.md)
- [default.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/default.md)
- [Dynamic Route Segments](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/dynamic-routes.md)
- [error.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/error.md)
- [forbidden.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/forbidden.md)
- [File-system conventions](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/index.md)
- [instrumentation-client.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/instrumentation-client.md)
- [instrumentation.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/instrumentation.md)
- [Intercepting Routes](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/intercepting-routes.md)
- [layout.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/layout.md)
- [loading.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/loading.md)
- [mdx-components.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/mdx-components.md)
- [middleware.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/middleware.md)
- [not-found.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/not-found.md)
- [page.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/page.md)
- [Parallel Routes](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/parallel-routes.md)
- [proxy.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md)
- [public Folder](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/public-folder.md)
- [Route Groups](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route-groups.md)
- [route.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md)
- [src Folder](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/src-folder.md)
- [template.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/template.md)
- [unauthorized.js](../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/unauthorized.md)

### Functions

- [after](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/after.md)
- [cacheLife](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/cacheLife.md)
- [cacheTag](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/cacheTag.md)
- [catchError](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/catchError.md)
- [connection](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/connection.md)
- [cookies](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/cookies.md)
- [draftMode](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/draft-mode.md)
- [fetch](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/fetch.md)
- [forbidden](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/forbidden.md)
- [generateImageMetadata](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-image-metadata.md)
- [generateMetadata](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-metadata.md)
- [generateSitemaps](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-sitemaps.md)
- [generateStaticParams](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-static-params.md)
- [generateViewport](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-viewport.md)
- [headers](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/headers.md)
- [ImageResponse](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/image-response.md)
- [Functions](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/index.md)
- [io](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/io.md)
- [navigation](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/navigation.md)
- [NextRequest](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/next-request.md)
- [NextResponse](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/next-response.md)
- [next/root-params](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/next-root-params.md)
- [notFound](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/not-found.md)
- [permanentRedirect](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/permanentRedirect.md)
- [prefetch](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/prefetch.md)
- [redirect](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/redirect.md)
- [refresh](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/refresh.md)
- [revalidatePath](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/revalidatePath.md)
- [revalidateTag](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/revalidateTag.md)
- [unauthorized](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/unauthorized.md)
- [unstable_cache](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/unstable_cache.md)
- [unstable_noStore](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/unstable_noStore.md)
- [unstable_rethrow](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/unstable_rethrow.md)
- [updateTag](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/updateTag.md)
- [useLinkStatus](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-link-status.md)
- [useOffline](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-offline.md)
- [useParams](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-params.md)
- [usePathname](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-pathname.md)
- [useReportWebVitals](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-report-web-vitals.md)
- [useRouter](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-router.md)
- [useSearchParams](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-search-params.md)
- [useServerInsertedHTML](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-server-inserted-html.md)
- [useSelectedLayoutSegment](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-selected-layout-segment.md)
- [useSelectedLayoutSegments](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-selected-layout-segments.md)
- [userAgent](../../node_modules/next/dist/docs/01-app/03-api-reference/04-functions/userAgent.md)

### Configuration

- [adapterPath](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/adapterPath.md)
- [agentFeedback](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/agentFeedback.md)
- [agentRules](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/agentRules.md)
- [agentUpgrade](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/agentUpgrade.md)
- [allowedDevOrigins](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/allowedDevOrigins.md)
- [appDir](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/appDir.md)
- [assetPrefix](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/assetPrefix.md)
- [authInterrupts](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/authInterrupts.md)
- [basePath](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/basePath.md)
- [cacheComponents](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/cacheComponents.md)
- [cacheHandlers](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/cacheHandlers.md)
- [cacheLife](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/cacheLife.md)
- [cacheMaxMemorySize](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/cacheMaxMemorySize.md)
- [compress](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/compress.md)
- [crossOrigin](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/crossOrigin.md)
- [cssChunking](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/cssChunking.md)
- [deploymentId](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/deploymentId.md)
- [devIndicators](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/devIndicators.md)
- [distDir](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/distDir.md)
- [enablePrerenderSourceMaps](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/enablePrerenderSourceMaps.md)
- [env](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/env.md)
- [expireTime](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/expireTime.md)
- [exportPathMap](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/exportPathMap.md)
- [exposeTestingApiInProductionBuild](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/exposeTestingApiInProductionBuild.md)
- [generateBuildId](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/generateBuildId.md)
- [generateEtags](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/generateEtags.md)
- [headers](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/headers.md)
- [htmlLimitedBots](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/htmlLimitedBots.md)
- [httpAgentOptions](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/httpAgentOptions.md)
- [images](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/images.md)
- [Custom Next.js Cache Handler](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/incrementalCacheHandlerPath.md)
- [next.config.js](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/index.md)
- [inlineCss](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/inlineCss.md)
- [instrumentationClientInject](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/instrumentationClientInject.md)
- [logging](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/logging.md)
- [mdxRs](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/mdxRs.md)
- [onDemandEntries](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/onDemandEntries.md)
- [optimizePackageImports](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/optimizePackageImports.md)
- [output](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/output.md)
- [outputHashSalt](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/outputHashSalt.md)
- [pageExtensions](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/pageExtensions.md)
- [partialPrefetching](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/partialPrefetching.md)
- [poweredByHeader](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/poweredByHeader.md)
- [prefetchInlining](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/prefetchInlining.md)
- [productionBrowserSourceMaps](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/productionBrowserSourceMaps.md)
- [proxyClientMaxBodySize](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/proxyClientMaxBodySize.md)
- [reactCompiler](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/reactCompiler.md)
- [reactMaxHeadersLength](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/reactMaxHeadersLength.md)
- [reactStrictMode](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/reactStrictMode.md)
- [redirects](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/redirects.md)
- [rewrites](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/rewrites.md)
- [sassOptions](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/sassOptions.md)
- [serverActions](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/serverActions.md)
- [serverComponentsHmrCache](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/serverComponentsHmrCache.md)
- [serverExternalPackages](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/serverExternalPackages.md)
- [skipProxyUrlNormalize](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/skipProxyUrlNormalize.md)
- [skipTrailingSlashRedirect](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/skipTrailingSlashRedirect.md)
- [staleTimes](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/staleTimes.md)
- [staticGeneration*](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/staticGeneration.md)
- [supportsImmutableAssets](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/supportsImmutableAssets.md)
- [taint](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/taint.md)
- [trailingSlash](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/trailingSlash.md)
- [transpilePackages](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/transpilePackages.md)
- [turbopack](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopack.md)
- [turbopackChunking](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackChunking.md)
- [Turbopack FileSystem Caching](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackFileSystemCache.md)
- [turbopackGc](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackGc.md)
- [turbopack.ignoreIssue](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackIgnoreIssue.md)
- [turbopackLazyDynamicImports](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackLazyDynamicImports.md)
- [turbopackLazyDynamicImportsSSR](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackLazyDynamicImportsSSR.md)
- [turbopackLocalPostcssConfig](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackLocalPostcssConfig.md)
- [Turbopack Memory Eviction](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackMemoryEviction.md)
- [turbopackPluginRuntimeStrategy](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackPluginRuntimeStrategy.md)
- [turbopackRustReactCompiler](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackRustReactCompiler.md)
- [typedRoutes](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/typedRoutes.md)
- [typescript](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/typescript.md)
- [urlImports](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/urlImports.md)
- [useLightningcss](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/useLightningcss.md)
- [useOffline](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/useOffline.md)
- [useTypeScriptCli](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/useTypeScriptCli.md)
- [webVitalsAttribution](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/webVitalsAttribution.md)
- [Custom Webpack Config](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/webpack.md)
- [TypeScript](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/02-typescript.md)
- [ESLint Plugin](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/03-eslint.md)
- [Configuration](../../node_modules/next/dist/docs/01-app/03-api-reference/05-config/index.md)

### CLI

- [create-next-app](../../node_modules/next/dist/docs/01-app/03-api-reference/06-cli/create-next-app.md)
- [CLI](../../node_modules/next/dist/docs/01-app/03-api-reference/06-cli/index.md)
- [next CLI](../../node_modules/next/dist/docs/01-app/03-api-reference/06-cli/next.md)

### Adapters

- [Configuration](../../node_modules/next/dist/docs/01-app/03-api-reference/07-adapters/01-configuration.md)
- [Creating an Adapter](../../node_modules/next/dist/docs/01-app/03-api-reference/07-adapters/02-creating-an-adapter.md)
- [API Reference](../../node_modules/next/dist/docs/01-app/03-api-reference/07-adapters/03-api-reference.md)
- [Testing Adapters](../../node_modules/next/dist/docs/01-app/03-api-reference/07-adapters/04-testing-adapters.md)
- [Routing with @next/routing](../../node_modules/next/dist/docs/01-app/03-api-reference/07-adapters/05-routing-with-next-routing.md)
- [Implementing PPR in an Adapter](../../node_modules/next/dist/docs/01-app/03-api-reference/07-adapters/06-implementing-ppr-in-an-adapter.md)
- [Runtime Integration](../../node_modules/next/dist/docs/01-app/03-api-reference/07-adapters/07-runtime-integration.md)
- [Invoking Entrypoints](../../node_modules/next/dist/docs/01-app/03-api-reference/07-adapters/08-invoking-entrypoints.md)
- [Output Types](../../node_modules/next/dist/docs/01-app/03-api-reference/07-adapters/09-output-types.md)
- [Routing Information](../../node_modules/next/dist/docs/01-app/03-api-reference/07-adapters/10-routing-information.md)
- [Use Cases](../../node_modules/next/dist/docs/01-app/03-api-reference/07-adapters/11-use-cases.md)
- [Supporting Immutable Static Assets](../../node_modules/next/dist/docs/01-app/03-api-reference/07-adapters/12-immutable-static-assets.md)
- [Adapters](../../node_modules/next/dist/docs/01-app/03-api-reference/07-adapters/index.md)
