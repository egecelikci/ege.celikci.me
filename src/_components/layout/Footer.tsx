import { lumeHelper } from "../../../lib/lume-helpers.ts";
import { QR_DISPLAY_SIZE, qrAssetPaths } from "../../../lib/qr.ts";
import author from "../../_data/author.ts";
import git from "../../_data/git.ts";
import site from "../../_data/site.ts";
import Icon from "../base/Icon.tsx";
import SourceLink from "../ui/SourceLink.tsx";
import Container from "./Container.tsx";

export interface FooterProps {
  page: Lume.Page;
  url: string;
  gitInfo?: Lume.Data["gitInfo"];
}

export default function Footer({ page, url, gitInfo }: FooterProps) {
  const formatDate = lumeHelper("date");
  const rawDate = page.data.updated ?? page.data.date;
  const revisionDate =
    rawDate instanceof Date || typeof rawDate === "string"
      ? rawDate
      : undefined;
  const qr = qrAssetPaths(url);
  const shortHash = gitInfo?.hash?.substring(0, 7);

  return (
    <footer class="site-footer">
      <Container width="narrow">
        <div class="site-footer__inner">
          <div class="site-footer__body">
            <nav class="site-footer__links" aria-label="Footer">
              <a href="/colophon/" class="site-footer__link">
                colophon
              </a>
              <span class="site-footer__sep" aria-hidden="true">
                &middot;
              </span>
              <a href="/feeds/" class="site-footer__link">
                feeds
              </a>
              <span class="site-footer__sep" aria-hidden="true">
                &middot;
              </span>
              <a href="/search/" class="site-footer__link">
                search
              </a>
              <span class="site-footer__sep" aria-hidden="true">
                &middot;
              </span>
              <a href="/keys/" class="site-footer__link">
                keys
              </a>
            </nav>

            <div class="site-footer__colophon">
              {(revisionDate || shortHash || page.sourcePath) && (
                <div class="site-footer__meta">
                  {revisionDate && (
                    <span>
                      updated {formatDate(revisionDate, "dd MMM yyyy")}
                    </span>
                  )}
                  {shortHash && (
                    <>
                      {revisionDate ? " (" : ""}
                      <a
                        href={`https://${git.host}/${author.username}/${site.host}/commit/${gitInfo?.hash}`}
                        class="site-footer__commit"
                        aria-label={`view latest commit: ${gitInfo?.hash}`}
                      >
                        {shortHash}
                      </a>
                      {revisionDate ? ")" : ""}
                    </>
                  )}
                  {(revisionDate || shortHash) && page.sourcePath && (
                    <span class="site-footer__sep" aria-hidden="true">
                      &mdash;
                    </span>
                  )}
                  <SourceLink
                    path={page.sourcePath}
                    text="edit page"
                    title="edit this page"
                  />
                </div>
              )}

              <div class="site-footer__license">
                <a
                  href="https://creativecommons.org/licenses/by-sa/4.0/"
                  rel="license"
                  itemprop="license"
                >
                  CC BY-SA 4.0
                </a>
              </div>
            </div>
          </div>

          <div class="site-footer__aside">
            <picture class="site-footer__qr">
              <source media="(prefers-color-scheme: dark)" srcset={qr.dark} />
              <img
                src={qr.light}
                width={QR_DISPLAY_SIZE}
                height={QR_DISPLAY_SIZE}
                alt={`QR code for ${url}`}
                loading="lazy"
                decoding="async"
              />
            </picture>

            <a href="#" class="site-footer__top" aria-label="Back to top">
              <span>top</span>
              <span class="site-footer__top-icon">
                <Icon name="arrow-up" size={12} classes="stroke-1.5" />
              </span>
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
