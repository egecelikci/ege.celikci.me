import { lumeHelper } from "../../../lib/lume-helpers.ts";
import author from "../../_data/author.ts";
import build from "../../_data/build.ts";
import git from "../../_data/git.ts";
import site from "../../_data/site.ts";
import Icon from "../base/Icon.tsx";
import SourceLink from "../ui/SourceLink.tsx";
import Container from "./Container.tsx";

interface Webring {
  name: string;
  url: string;
  prev: string;
  next: string;
  emoji: string;
}

export interface FooterProps {
  page: Lume.Page;
  gitInfo?: Lume.Data["gitInfo"];
  webrings?: Webring[];
}

export default function Footer({ page, gitInfo, webrings }: FooterProps) {
  const formatDate = lumeHelper("date");
  const year = formatDate(build.timestamp, "yyyy");
  const rawDate = page.data.updated ?? page.data.date;
  const revisionDate =
    rawDate instanceof Date || typeof rawDate === "string"
      ? rawDate
      : undefined;

  return (
    <footer class="site-footer">
      <Container width="narrow">
        <div class="site-footer__inner">
          <div class="site-footer__meta">
            <div class="site-footer__copyright">
              <span role="img" aria-label="Copyright">
                &copy;
              </span>
              <time itemprop="copyrightYear" datetime={year}>
                {year}
              </time>
              <span
                class="h-card p-author"
                itemprop="author copyrightHolder"
                itemscope
                itemtype="https://schema.org/Person"
                itemid={`${site.url}/#person`}
              >
                <a
                  href={site.url}
                  class="site-footer__author u-url u-uid p-name"
                  rel="me author"
                  itemprop="url"
                >
                  <span itemprop="name">{author.name}</span>
                </a>
                <link itemprop="email" href={`mailto:${author.email}`} />
              </span>
            </div>

            <span class="site-footer__sep">|</span>
            <a href="/colophon/" class="site-footer__link">
              colophon
            </a>

            <span class="site-footer__sep">|</span>
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              class="site-footer__link"
              rel="license"
              itemprop="license"
            >
              CC BY-SA 4.0
            </a>

            {gitInfo?.hash && (
              <>
                <span class="site-footer__sep">|</span>
                <a
                  href={`https://${git.host}/${author.username}/${site.host}/commit/${gitInfo.hash}`}
                  class="site-footer__commit"
                  aria-label={`view latest commit: ${gitInfo.hash}`}
                >
                  {gitInfo.hash.substring(0, 7)}
                </a>
              </>
            )}

            {revisionDate && (
              <>
                <span class="site-footer__sep">|</span>
                <div class="site-footer__rev">
                  <span class="site-footer__rev-label">rev.</span>
                  {formatDate(revisionDate, "dd MMM yyyy")}
                </div>
              </>
            )}
          </div>

          <div class="site-footer__utility">
            <SourceLink
              path={page.sourcePath}
              text="edit"
              title="edit this page"
            />

            <a href="/search/" class="site-footer__link">
              search
            </a>

            <a href="/feeds/" class="site-footer__link">
              feeds
            </a>

            <a href="#" class="precision-link" aria-label="Back to top">
              <span class="reveal-slide-up">
                <Icon name="arrow-up" size={14} classes="stroke-1.5" />
              </span>
            </a>
          </div>
        </div>

        {webrings && webrings.length > 0 && (
          <div class="site-footer__webring">
            {webrings.map((ring) => (
              <div class="site-footer__ring">
                <a
                  href={ring.prev}
                  class="site-footer__ring-nav"
                  aria-label="Previous site"
                >
                  <span class="reveal-slide-left">
                    <Icon name="arrow-left" size={12} />
                  </span>
                </a>
                <span class="site-footer__ring-an">An</span>
                <a href={ring.url} class="site-footer__ring-name">
                  {ring.name}
                </a>
                <span class="site-footer__ring-emoji">{ring.emoji}</span>
                <a
                  href={ring.next}
                  class="site-footer__ring-nav"
                  aria-label="Next site"
                >
                  <span class="reveal-slide-right">
                    <Icon name="arrow-right" size={12} />
                  </span>
                </a>
              </div>
            ))}
          </div>
        )}
      </Container>
    </footer>
  );
}
