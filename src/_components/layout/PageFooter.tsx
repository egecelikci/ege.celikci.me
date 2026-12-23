import type { WebmentionStats } from "../../../_config/types.ts";
import { summarizeWebmentions } from "../../../lib/webmentions.ts";
import ActivityMeta from "../ui/ActivityMeta.tsx";
import Webmentions, { type SanitizedWebmention } from "../ui/Webmentions.tsx";
import LinkLine from "./LinkLine.tsx";

export interface PageFooterProps {
  footerExtension?: string | JSX.Children;
  show_webmentions?: boolean;
  interactions?: SanitizedWebmention[];
  stats?: WebmentionStats;
  syndication?: Record<string, string>;
}

export default function PageFooter({
  footerExtension,
  show_webmentions,
  interactions,
  stats,
  syndication,
}: PageFooterProps) {
  const extensionNode =
    typeof footerExtension === "string"
      ? footerExtension.trim()
        ? { __html: footerExtension }
        : null
      : (footerExtension ?? null);

  const showInteractions = Boolean(
    show_webmentions && interactions && interactions.length > 0,
  );
  const showStats = Boolean(
    show_webmentions &&
    stats &&
    (stats.replies > 0 || stats.reposts > 0 || stats.likes > 0),
  );
  const hasSyndication = Boolean(
    syndication?.mastodon || syndication?.bluesky || syndication?.instagram,
  );
  const hasActivity = showInteractions || showStats || hasSyndication;

  if (!extensionNode && !hasActivity) return null;

  return (
    <footer class="page-footer">
      <div class="page-footer__meta">
        {extensionNode && (
          <div class="page-footer__extension">{extensionNode}</div>
        )}

        {hasActivity && (
          <>
            <div class="page-footer__activity-row">
              <div class="page-footer__activity-left">
                <div class="page-footer__interactions">
                  {showInteractions && interactions && (
                    <LinkLine
                      label="mentions"
                      items={[
                        {
                          icon: "at-sign",
                          catalog: "lucide",
                          label: summarizeWebmentions(interactions),
                        },
                        {
                          icon: "badge-question-mark",
                          catalog: "lucide",
                          url: "https://indieweb.org/Webmention",
                          label: "What’s this?",
                        },
                      ]}
                    />
                  )}
                </div>
              </div>

              <div class="page-footer__syndication">
                <ActivityMeta
                  stats={showInteractions ? null : stats}
                  syndication={syndication}
                />
              </div>
            </div>

            {showInteractions && interactions && (
              <Webmentions mentions={interactions} />
            )}
          </>
        )}
      </div>
    </footer>
  );
}
