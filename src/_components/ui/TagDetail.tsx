import { lumeHelper } from "../../../lib/lume-helpers.ts";
import EmptyState from "../base/EmptyState.tsx";
import Tag from "../base/Tag.tsx";
import EntryRow from "./EntryRow.tsx";
import SectionHeader from "./SectionHeader.tsx";

export interface TagDetailProps {
  tag: string;
  search: Lume.Data["search"];
  comp: Lume.Data["comp"];
}

export default function TagDetail({ tag, search, comp }: TagDetailProps) {
  const slugify = lumeHelper("slugify");
  const matchingEntries = search.pages<Lume.GlobalData>(
    `'${tag}' type!=index`,
    "date=desc",
  );

  const relatedTags: string[] = [];
  for (const entry of matchingEntries) {
    if (!Array.isArray(entry.tags)) continue;
    for (const t of entry.tags) {
      if (t !== tag && !relatedTags.includes(t)) {
        relatedTags.push(t);
      }
    }
  }

  return (
    <div class="tag-detail">
      {matchingEntries.length > 0 ? (
        <div>
          <div class="h-feed entry-timeline">
            <section class="entry-timeline__group">
              <div class="entry-timeline__list">
                {matchingEntries.map((entry) => (
                  <EntryRow entry={entry} showDate comp={comp} />
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : (
        <EmptyState
          icon="inbox"
          title="no entries found"
          description={`no pages found tagged with #${tag}`}
        />
      )}

      {relatedTags.length > 0 && (
        <div class="tag-detail__related">
          <SectionHeader title="related topics" level={3} />
          <div class="tag-detail__related-list">
            {relatedTags.map((t) => {
              const tagCount = search.pages(`'${t}'`).length;
              return (
                <div class="tag-detail__tag">
                  <Tag
                    content={t}
                    href={`/tags/${slugify(t)}/`}
                    classes="text-base"
                  />
                  <span class="tag-detail__tag-count">{tagCount}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
