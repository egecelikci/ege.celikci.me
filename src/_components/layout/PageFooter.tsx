import type { WebmentionStats } from "../../../_config/types.ts";
import type { Webmention } from "../../types/index.ts";
import LinkLine from "./LinkLine.tsx";

export interface PageFooterProps {
  footerExtension?: string | JSX.Children;
  show_webmentions?: boolean;
  interactions?: Webmention[];
  stats?: WebmentionStats;
  syndication?: Record<string, string>;
  comp: Lume.Data["comp"];
}

export default async function PageFooter({
  footerExtension,
  show_webmentions,
  interactions,
  stats,
  syndication,
  comp,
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

  // Still `.vto` until ui/ converts; switch to direct ES imports then.
  const activityMetaHtml = hasActivity
    ? await comp.ui.ActivityMeta({
        stats: showInteractions ? null : stats,
        syndication,
      })
    : "";
  const facesHtml = showInteractions
    ? await comp.ui.WebmentionFaces({ mentions: interactions })
    : "";
  const commentsHtml = showInteractions
    ? await comp.ui.WebmentionComments({ mentions: interactions })
    : "";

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
                          label: `${interactions.length} ${interactions.length === 1 ? "interaction" : "interactions"}`,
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

              <div
                class="page-footer__syndication"
                dangerouslySetInnerHTML={{ __html: activityMetaHtml }}
              />
            </div>

            {showInteractions && (
              <>
                <div
                  id="interactions"
                  class="page-footer__faces"
                  dangerouslySetInnerHTML={{ __html: facesHtml }}
                />
                <div dangerouslySetInnerHTML={{ __html: commentsHtml }} />
              </>
            )}
          </>
        )}
      </div>
    </footer>
  );
}
