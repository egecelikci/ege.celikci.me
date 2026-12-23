import { filters } from "../../../_config/filters.ts";
import { lumeHelper } from "../../../lib/lume-helpers.ts";
import build from "../../_data/build.ts";
import site from "../../_data/site.ts";
import SocialLinks from "../../_components/features/SocialLinks.tsx";
import Breadcrumbs from "../../_components/layout/Breadcrumbs.tsx";
import Container from "../../_components/layout/Container.tsx";
import Footer from "../../_components/layout/Footer.tsx";
import Lightbox from "../../_components/ui/Lightbox.tsx";

const PRELOAD_FONTS = [
  "/assets/fonts/dm-sans-normal-100-1000-latin.woff2",
  "/assets/fonts/dm-sans-normal-100-1000-latin-ext.woff2",
  "/assets/fonts/dm-mono-normal-400-latin.woff2",
];

type BaseData = Lume.Data & {
  extraStyles?: string[];
  canonicalUrl?: string;
  crumbSuffix?: string;
  webrings?: Array<{
    name: string;
    url: string;
    prev: string;
    next: string;
    emoji: string;
  }>;
};

export default function BaseLayout({
  title,
  type,
  date,
  lang,
  url: pageUrl,
  canonicalUrl,
  extraStyles,
  alternateFeeds,
  searchable,
  noindex,
  nav,
  navigation,
  crumbSuffix,
  page,
  gitInfo,
  webrings,
  children,
}: BaseData) {
  const resolveUrl = lumeHelper("url");
  const pageLang = lang || site.lang;
  const absoluteUrl = resolveUrl(pageUrl, true);
  const pageTitle =
    title && title !== site.title
      ? `${title} | ${site.title}`
      : type === "note"
        ? `${filters.noteTitle({ title, date })} | ${site.title}`
        : site.title;

  return (
    <>
      {{ __html: "<!DOCTYPE html>" }}
      <html lang={pageLang}>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="theme-color" content="#fef6e4" />
          <meta
            name="theme-color"
            content="#463366"
            media="(prefers-color-scheme: dark)"
          />
          <meta name="color-scheme" content="light dark" />
          <title>{pageTitle}</title>
          <link rel="dns-prefetch" href="https://webmention.io" />

          {PRELOAD_FONTS.map((href) => (
            <link
              rel="preload"
              href={href}
              as="font"
              type="font/woff2"
              crossorigin="anonymous"
            />
          ))}

          <link
            rel="modulepreload"
            href={`/assets/scripts/main.js?v=${build.id}`}
          />
          <link
            rel="stylesheet"
            href={`/assets/styles/site.css?v=${build.id}`}
          />
          <link
            rel="stylesheet"
            href={`/assets/styles/vendor/photoswipe.css?v=${build.id}`}
          />
          {(extraStyles ?? []).map((css) => (
            <link
              rel="stylesheet"
              href={`/assets/styles/vendor/${css}.css?v=${build.id}`}
            />
          ))}

          <link rel="canonical" href={canonicalUrl || absoluteUrl} />
          <link rel="manifest" href={resolveUrl("/manifest.json")} />
          <link
            type="application/atom+xml"
            rel="alternate"
            href={`${site.url}/feed.atom`}
            title={site.title}
          />
          {(alternateFeeds ?? []).map((feed) => (
            <link
              rel="alternate"
              type={feed.type}
              title={`${title ? `${title} | ` : ""}${feed.label}`}
              href={feed.url}
            />
          ))}

          {/* https://github.com/darkreader/darkreader/blob/main/CONTRIBUTING.md#disabling-dark-reader-on-your-site */}
          <meta name="darkreader-lock" />
          {noindex && <meta name="robots" content="noindex, nofollow" />}

          <link
            rel="authorization_endpoint"
            href="https://indieauth.com/auth"
          />
          <link
            rel="token_endpoint"
            href="https://tokens.indieauth.com/token"
          />
          <link
            rel="pingback"
            href={`https://webmention.io/${site.host}/xmlrpc`}
          />
          <link
            rel="webmention"
            href={`https://webmention.io/${site.host}/webmention`}
          />
        </head>

        <body
          itemscope
          itemtype={filters.pageType({ url: pageUrl, type })}
          data-pagefind-ignore={
            searchable === false || noindex ? "all" : undefined
          }
        >
          <a href="#main" class="skip-link">
            skip to main content
          </a>

          <meta itemprop="url" content={absoluteUrl} />
          <meta itemprop="inLanguage" content={pageLang} />

          <header id="site-header" class="site-header" aria-label="Site Header">
            <Container width="narrow">
              <div class="site-header__bar">
                <div class="reveal-self">
                  <Breadcrumbs
                    url={pageUrl}
                    title={title}
                    nav={nav}
                    navigation={navigation}
                    crumbSuffix={crumbSuffix}
                  />
                </div>
              </div>
            </Container>
          </header>

          <main id="main" tabindex={-1}>
            {children}
          </main>

          <Footer page={page} gitInfo={gitInfo} webrings={webrings} />
          <SocialLinks />
          <Lightbox />

          <script type="module" src={`/assets/scripts/main.js?v=${build.id}`} />
        </body>
      </html>
    </>
  );
}
