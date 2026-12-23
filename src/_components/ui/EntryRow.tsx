import { lumeHelper } from "../../../lib/lume-helpers.ts";
import { pageIcon } from "../../../lib/page-icons.ts";
import author from "../../_data/author.ts";
import site from "../../_data/site.ts";
import Icon from "../base/Icon.tsx";
import ActivityMeta from "./ActivityMeta.tsx";
import Media from "./Media.tsx";

export interface EntryRowProps {
  entry: Lume.Data;
  showDate?: boolean;
  hideLabel?: boolean;
  hideYear?: boolean;
  titleLevel?: 2 | 3 | 4;
  comp: Lume.Data["comp"];
}

export default async function EntryRow({
  entry,
  showDate = true,
  hideLabel,
  hideYear,
  titleLevel = 2,
  comp,
}: EntryRowProps) {
  const formatDate = lumeHelper("date");
  const url = lumeHelper("url");
  const kind = pageIcon(entry);
  const isNote =
    entry.type === "note" || Boolean(entry.url?.startsWith("/notes/"));
  const typeLabel = isNote ? "note" : entry.type || "entry";
  const showTitle = Boolean(
    entry.title &&
    (!isNote || !(entry as { isAutoTitle?: boolean }).isAutoTitle),
  );
  const entryUrl = entry.url ? url(entry.url) : "";

  const parsedDate =
    entry.date instanceof Date
      ? entry.date
      : typeof entry.date === "string"
        ? new Date(entry.date)
        : null;
  const hasValidDate = Boolean(
    parsedDate && !Number.isNaN(parsedDate.getTime()),
  );

  let isoDate = "";
  let formattedDate = "";
  if (hasValidDate && parsedDate) {
    isoDate = formatDate(parsedDate, "yyyy-MM-dd") ?? "";
    const pattern = `dd MMM${hideYear ? "" : " yyyy"}${isNote ? " HH:mm" : ""}`;
    formattedDate = formatDate(parsedDate, pattern) ?? "";
  }

  const syndication = (entry as { syndication?: Record<string, string> })
    .syndication;
  const hasStats = Boolean(
    isNote &&
    entry.stats &&
    (entry.stats.replies > 0 ||
      entry.stats.reposts > 0 ||
      entry.stats.likes > 0),
  );
  const hasSyndication = Boolean(
    syndication?.mastodon || syndication?.bluesky || syndication?.instagram,
  );

  const metaLine = (
    <header class="entry-row__header">
      {showDate && hasValidDate && (
        <time datetime={isoDate} class="entry-row__date dt-published">
          {formattedDate}
        </time>
      )}
      <span class="entry-row__type">
        <Icon name={kind.icon} catalog={kind.catalog} classes="w-3 h-3" />
        {!showDate && !hideLabel && typeLabel}
      </span>

      {Array.isArray(entry.tags) && entry.tags.length > 0 && (
        <div class="entry-row__tags">
          {entry.tags.slice(0, 2).map((tag: string) => (
            <span class="p-category">#{tag}</span>
          ))}
        </div>
      )}

      <div class="divider entry-row__divider" />

      {(hasStats || hasSyndication) && (
        <ActivityMeta
          stats={hasStats ? entry.stats : null}
          syndication={syndication}
          classes="entry-row__meta"
        />
      )}
    </header>
  );

  const Heading = `h${titleLevel}` as const;
  let noteHtml = "";
  if (isNote && typeof entry.content === "string") {
    const vtoContext = { ...entry, author, site, comp };
    noteHtml = await lumeHelper("mdRemark")(
      await lumeHelper("vto")(entry.content, vtoContext),
    );
  }

  return (
    <article class="h-entry entry-row">
      <div class="entry-row__body">
        {!showTitle && metaLine}

        <div class="entry-row__main">
          {showTitle && (
            <Heading class="p-name entry-row__title">{entry.title}</Heading>
          )}

          {isNote ? (
            <div
              class="e-content markdown entry-row__content"
              dangerouslySetInnerHTML={{ __html: noteHtml }}
            />
          ) : (
            <div class="e-content markdown entry-row__content">
              {entry.description || ""}
            </div>
          )}
        </div>

        {showTitle && metaLine}

        {isNote && entry.images && entry.images.length > 0 && (
          <div class="entry-row__media">
            <Media images={entry.images} postUrl={entry.url} limit={4} />
          </div>
        )}
      </div>

      <a
        href={entryUrl}
        class="u-url entry-row__link"
        aria-label={`View ${typeLabel}`}
      />
    </article>
  );
}
