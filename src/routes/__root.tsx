import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader, SiteFooter } from "@/components/store/SiteHeader";
import { MobileNav } from "@/components/store/MobileNav";
import { Toaster } from "@/components/ui/sonner";
import { siteConfig } from "@/config/site.config";
import { StorefrontSettingsProvider, storefrontSettingsQuery } from "@/lib/storefront-settings";
import {
  buildGoogleFontsHref,
  buildThemeStyleCss,
  getDefaultStorefrontSettings,
} from "@/lib/storefront-settings.schema";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Halaman tidak ditemukan</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="btn-store inline-flex items-center justify-center bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Halaman tidak dapat dimuat</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Terjadi kendala pada server. Silakan muat ulang atau kembali ke beranda.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Coba lagi
          </button>
          <a
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Ke beranda
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(storefrontSettingsQuery()),
  head: ({ loaderData }) => {
    const settings = loaderData ?? getDefaultStorefrontSettings();
    const seo = settings.general.seo;
    const headerThemeColor = settings.appearance.general.colors.primary || "#0d0e0c";
    const gtmId = /^GTM-[A-Z0-9]+$/i.test(seo.gtmId) ? seo.gtmId : "";
    const gaId = /^(G|UA)-[A-Z0-9-]+$/i.test(seo.gaMeasurementId) ? seo.gaMeasurementId : "";

    const scripts: Array<Record<string, unknown>> = [];
    if (gtmId) {
      scripts.push({
        children: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`,
      });
    }
    if (gaId) {
      scripts.push({
        src: `https://www.googletagmanager.com/gtag/js?id=${gaId}`,
        async: true,
      });
      scripts.push({
        children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`,
      });
    }

    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { name: "theme-color", content: headerThemeColor },
        { name: "msapplication-navbutton-color", content: headerThemeColor },
        { name: "msapplication-TileColor", content: headerThemeColor },
        { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
        { title: seo.metaTitle || siteConfig.name },
        { name: "description", content: seo.metaDescription || siteConfig.description },
        { property: "og:site_name", content: settings.general.header.logoText || siteConfig.name },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(!seo.robotsIndex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
        ...(seo.ogImageUrl ? [{ property: "og:image", content: seo.ogImageUrl }] : []),
        ...(seo.googleSiteVerification
          ? [{ name: "google-site-verification", content: seo.googleSiteVerification }]
          : []),
        ...(seo.bingSiteVerification
          ? [{ name: "msvalidate.01", content: seo.bingSiteVerification }]
          : []),
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        { rel: "stylesheet", href: buildGoogleFontsHref(settings) },
        { rel: "preconnect", href: siteConfig.storeUrl },
      ],
      styles: [{ id: "storefront-theme", children: buildThemeStyleCss(settings) }],
      scripts,
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const initialSettings = Route.useLoaderData();
  const isAdminRoute = useRouterState({ select: (s) => s.location.pathname.startsWith("/mgmt") });

  return (
    <QueryClientProvider client={queryClient}>
      <RootInner initialSettings={initialSettings} isAdminRoute={isAdminRoute} />
    </QueryClientProvider>
  );
}

function RootInner({
  initialSettings,
  isAdminRoute,
}: {
  initialSettings: ReturnType<typeof getDefaultStorefrontSettings>;
  isAdminRoute: boolean;
}) {
  const { data: settings = initialSettings } = useQuery({
    ...storefrontSettingsQuery(),
    initialData: initialSettings,
  });

  useEffect(() => {
    const styleEl = document.getElementById("storefront-theme");
    if (styleEl) styleEl.textContent = buildThemeStyleCss(settings);

    const headerColor = settings.appearance.general.colors.primary || "#0d0e0c";
    for (const metaName of ["theme-color", "msapplication-navbutton-color", "msapplication-TileColor"]) {
      const meta = document.querySelector<HTMLMetaElement>(`meta[name="${metaName}"]`);
      if (meta) meta.content = headerColor;
    }
  }, [settings]);

  return (
    <StorefrontSettingsProvider value={settings}>
      {isAdminRoute ? (
        <Outlet />
      ) : (
        <>
          <SiteHeader />
          <main className="min-h-[60vh] overflow-x-clip">
            <Outlet />
          </main>
          <div className="pb-24 md:pb-0">
            <SiteFooter />
          </div>
          <MobileNav />
        </>
      )}
      <Toaster position="top-center" />
    </StorefrontSettingsProvider>
  );
}
