import { filters } from "../../../_config/filters.ts";
import type { WebmentionStats } from "../../../_config/types.ts";
import Icon from "../base/Icon.tsx";

const SYNDICATION_PLATFORMS = [
  { key: "bluesky", label: "Bluesky" },
  { key: "mastodon", label: "Mastodon" },
  { key: "instagram", label: "Instagram" },
] as const;

export interface ActivityMetaProps {
  stats?: WebmentionStats | null;
  syndication?: Partial<
    Record<(typeof SYNDICATION_PLATFORMS)[number]["key"], string>
  >;
  classes?: string;
}

export default function ActivityMeta({
  stats,
  syndication,
  classes,
}: ActivityMetaProps) {
  const hasStats = Boolean(
    stats && (stats.replies > 0 || stats.reposts > 0 || stats.likes > 0),
  );

  return (
    <div class={classes ? `activity-meta ${classes}` : "activity-meta"}>
      {hasStats && stats && (
        <ul class="activity-meta__stats">
          {stats.replies > 0 && (
            <li class="activity-meta__stat" title={`${stats.replies} mentions`}>
              <Icon name="message-square" />
              <span>{filters.humanizeNumber(stats.replies)}</span>
            </li>
          )}
          {stats.reposts > 0 && (
            <li class="activity-meta__stat" title={`${stats.reposts} reposts`}>
              <Icon name="repeat-2" />
              <span>{filters.humanizeNumber(stats.reposts)}</span>
            </li>
          )}
          {stats.likes > 0 && (
            <li class="activity-meta__stat" title={`${stats.likes} likes`}>
              <Icon name="heart" />
              <span>{filters.humanizeNumber(stats.likes)}</span>
            </li>
          )}
        </ul>
      )}

      {syndication && (
        <>
          {hasStats && <div class="activity-meta__divider" />}
          <div class="activity-meta__syndication">
            {SYNDICATION_PLATFORMS.map(({ key, label }) => {
              const href = syndication[key];
              if (!href) return null;
              return (
                <a
                  href={href}
                  class={`u-syndication activity-meta__syndication-link activity-meta__syndication-link--${key}`}
                  aria-label={`View on ${label}`}
                  title={`View on ${label}`}
                  target="_blank"
                  rel="noopener noreferrer syndication"
                >
                  <Icon name={key} catalog="simpleicons" size={16} />
                </a>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
