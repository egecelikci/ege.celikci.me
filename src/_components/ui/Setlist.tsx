const UUID_RE = /([a-f0-9-]{36})/;

function decodeEntities(str: string): string {
  return str
    .replace(/&(?:lsqb|lbrack|#91|#x5b);/g, "[")
    .replace(/&(?:rsqb|rbrack|#93|#x5d);/g, "]")
    .replace(/&(?:amp|AMP|#38|#x26);/g, "&");
}

function parseMBLink(str: string): { id: string | null; name: string } {
  const match = str.match(/\[([^|\]]+)\|([^\]]+)\]/);
  if (!match) return { id: null, name: decodeEntities(str) };

  const mbidMatch = match[1].match(UUID_RE);
  return {
    id: mbidMatch ? mbidMatch[1] : null,
    name: decodeEntities(match[2]),
  };
}

type SetlistItem =
  | { type: "section"; title: string; href: string | null }
  | { type: "info"; title: string }
  | { type: "track"; title: string; href: string | null; marker: string };

interface SetlistGroup {
  id: string | null;
  name: string | null;
  flow: Array<
    | { type: "track"; workId: string | null; title: string }
    | { type: "info"; title: string }
  >;
}

function parseSetlist(content: string): SetlistItem[] {
  const groups: SetlistGroup[] = [];
  let current: SetlistGroup | null = null;

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith("@")) {
      const { id, name } = parseMBLink(trimmed.slice(1).trim());
      current = { id, name, flow: [] };
      groups.push(current);
    } else if (trimmed.startsWith("*")) {
      if (!current) {
        current = { id: null, name: null, flow: [] };
        groups.push(current);
      }
      const { id, name } = parseMBLink(trimmed.slice(1).trim());
      current.flow.push({ type: "track", workId: id, title: name });
    } else if (trimmed.startsWith("#") && current) {
      current.flow.push({
        type: "info",
        title: decodeEntities(trimmed.slice(1).trim()),
      });
    }
  }

  const items: SetlistItem[] = [];
  for (const group of groups) {
    let counter = 1;
    for (const entry of group.flow) {
      if (entry.type === "info") {
        items.push({ type: "info", title: entry.title });
        continue;
      }

      if (counter === 1) {
        items.push({
          type: "section",
          title: group.name || "Setlist",
          href: group.id ? `https://listenbrainz.org/artist/${group.id}` : null,
        });
      }

      items.push({
        type: "track",
        title: entry.title,
        href: entry.workId
          ? `https://musicbrainz.org/work/${entry.workId}`
          : null,
        marker: `${String(counter++).padStart(2, "0")}.`,
      });
    }
  }

  return items;
}

export interface SetlistProps {
  content?: string;
}

export default function Setlist({ content = "" }: SetlistProps) {
  const items = content ? parseSetlist(content) : [];

  return (
    <div class="index-list">
      <ul class="index-list__group">
        {items.map((item) => {
          if (item.type === "section") {
            return (
              <li class="index-list__section">
                <span class="index-list__section-label">
                  <b>
                    {item.href ? (
                      <a href={item.href} class="setlist__artist-link">
                        {item.title}
                      </a>
                    ) : (
                      item.title
                    )}
                  </b>
                </span>
              </li>
            );
          }

          if (item.type === "info") {
            return (
              <li class="index-list__info">
                <span class="index-list__info-label">{item.title}</span>
              </li>
            );
          }

          const inner = (
            <>
              <span class="index-list__marker">{item.marker}</span>
              <span class="index-list__title">
                <i>{item.title}</i>
              </span>
              <span class="index-list__connector" />
            </>
          );

          return (
            <li
              class={
                item.href
                  ? "index-list__row index-list__row--link"
                  : "index-list__row"
              }
            >
              {item.href ? (
                <a
                  href={item.href}
                  class="index-list__link index-list__link--href"
                >
                  {inner}
                </a>
              ) : (
                <span class="index-list__link index-list__link--static">
                  {inner}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
