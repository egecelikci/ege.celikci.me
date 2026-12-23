import { lumeHelper } from "../../lib/lume-helpers.ts";
import EmptyState from "../_components/base/EmptyState.tsx";
import Tag from "../_components/base/Tag.tsx";

export const title = "topics";
export const searchable = false;
export const noindex = true;
export const prose = false;
export const navigation = {
  parent: "/",
};

export default function TagsPage({ search }: Lume.Data) {
  const slugify = lumeHelper("slugify");
  const allTags = search.values<string>("tags");

  return (
    <ul class="h-feed tag-cloud">
      {allTags.length > 0 ? (
        allTags.map((tag) => {
          const tagCount = search.pages(`'${tag}'`).length;
          return (
            <li class="tag-cloud__item">
              <Tag content={tag} href={`/tags/${slugify(tag)}/`} />
              <span class="tag-cloud__count">{tagCount}</span>
            </li>
          );
        })
      ) : (
        <div class="tag-cloud__empty">
          <EmptyState
            icon="tag"
            title="no topics found"
            description="tags will appear here once you add them to your posts or notes"
          />
        </div>
      )}
    </ul>
  );
}
