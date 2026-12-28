import { lumeHelper } from "../../../lib/lume-helpers.ts";
import author from "../../_data/author.ts";
import site from "../../_data/site.ts";
import ActivityMeta from "./ActivityMeta.tsx";
import Media from "./Media.tsx";

export interface EntryRowProps {
  entry: Lume.Data;
  showDate?: boolean;
  hideYear?: boolean;
  titleLevel?: 2 | 3 | 4;
  comp: Lume.Data["comp"];
}

export default async function EntryRow({
  entry,
  showDate = true,
  hideYear,
  titleLevel = 2,
  comp,
}: EntryRowProps) {
  const formatDate = lumeHelper("date");
  const url = lumeHelper("url");
  const isNote =
    entry.type === "note" || Boolean(entry.url?.startsWith("/notes/"));
  const typeLabel = isNote ? "note" : entry.type || "entry";
  const showTitle = Boolean(entry.title);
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
  let dateLabel = "";
  let timeLabel = "";
  if (hasValidDate && parsedDate) {
    isoDate = formatDate(parsedDate, "yyyy-MM-dd") ?? "";
    dateLabel =
      formatDate(parsedDate, hideYear ? "dd MMM" : "dd MMM yyyy") ?? "";
    if (isNote) {
      timeLabel = formatDate(parsedDate, "HH:mm") ?? "";
    }
  }

  const tags = Array.isArray(entry.tags) ? entry.tags.slice(0, 2) : [];
  const syndication = (entry as { syndication?: Record<string, string> })
    .syndication;
  const hasStats = Boolean(
    isNote &&
    entry.stats &&
    (entry.stats.replies > 0 ||
      entry.stats.reposts > 0 ||
      entry.stats.likes > 0),
  );
  const hasSyndication = Boolean(syndication?.mastodon || syndication?.bluesky);
  const hasFoot = tags.length > 0 || hasStats || hasSyndication;

  const Heading = `h${titleLevel}` as const;
  let noteHtml = "";
  if (isNote && typeof entry.content === "string") {
    const engine = entry.templateEngine;
    const usesVto = Array.isArray(engine)
      ? engine.includes("vto")
      : engine === "vto";
    const source = usesVto
      ? await lumeHelper("vto")(entry.content, { ...entry, author, site, comp })
      : entry.content;
    noteHtml = (await lumeHelper("mdRemark")(source)).trim();
  }
  const hasBody = isNote ? noteHtml.length > 0 : Boolean(entry.description);

  return (
    <article class="h-entry entry-row">
      {showDate && hasValidDate && (
        <div class="entry-row__gutter">
          <time datetime={isoDate} class="entry-row__date dt-published">
            {dateLabel}
          </time>
          {timeLabel && <span class="entry-row__time">{timeLabel}</span>}
        </div>
      )}

      <div class="entry-row__main">
        {showTitle && (
          <Heading class="p-name entry-row__title">{entry.title}</Heading>
        )}

        {hasBody &&
          (isNote ? (
            <div
              class="e-content markdown entry-row__content"
              dangerouslySetInnerHTML={{ __html: noteHtml }}
            />
          ) : (
            <div class="e-content markdown entry-row__content">
              {entry.description}
            </div>
          ))}

        {isNote && entry.images && entry.images.length > 0 && (
          <div class="entry-row__media">
            <Media images={entry.images} postUrl={entry.url} limit={4} />
          </div>
        )}

        {hasFoot && (
          <footer class="entry-row__foot">
            {tags.length > 0 && (
              <div class="entry-row__tags">
                {tags.map((tag: string) => (
                  <span class="p-category">#{tag}</span>
                ))}
              </div>
            )}

            {(hasStats || hasSyndication) && (
              <ActivityMeta
                stats={hasStats ? entry.stats : null}
                syndication={syndication}
                classes="entry-row__meta"
              />
            )}
          </footer>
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
