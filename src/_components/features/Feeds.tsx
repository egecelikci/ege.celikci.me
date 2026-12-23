import { lumeHelper } from "../../../lib/lume-helpers.ts";
import site from "../../_data/site.ts";
import EmptyState from "../base/EmptyState.tsx";
import Icon from "../base/Icon.tsx";
import Tag from "../base/Tag.tsx";
import SectionHeader from "../ui/SectionHeader.tsx";

export interface FeedLink {
  title: string;
  url: string;
}

export interface FeedCategory {
  title?: string;
  desc?: string;
  feeds: FeedLink[];
}

export interface FeedsProps {
  primary_label?: string;
  primary_desc?: string;
  primary_feeds: FeedLink[];
  filtered_feeds: FeedCategory[];
  search: Lume.Data["search"];
}

export default function Feeds({
  primary_label = "site feed",
  primary_desc,
  primary_feeds,
  filtered_feeds,
  search,
}: FeedsProps) {
  const slugify = lumeHelper("slugify");
  const allTags = [...search.values<string>("tags")].sort();

  return (
    <div class="feeds">
      <section class="feeds__section">
        <SectionHeader title={primary_label} level={2} />
        <div class="feeds__list">
          <div class="feeds__row">
            <span class="feeds__row-desc">{primary_desc}</span>
            <div class="feeds__actions">
              {primary_feeds.map((feed) => (
                <a
                  href={`${site.url}${feed.url}`}
                  class="feeds__link"
                  target="_blank"
                >
                  {feed.title.split(" ")[0].toLowerCase()}{" "}
                  <Icon name="external-link" classes="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section class="feeds__section">
        <SectionHeader title="other feeds" level={2} />
        <div class="feeds__list">
          {filtered_feeds.map((cat) => (
            <div class="feeds__row">
              <div class="feeds__row-text">
                <span class="feeds__row-title">{cat.title}</span>
                <span class="feeds__row-desc">{cat.desc}</span>
              </div>
              <div class="feeds__actions">
                {cat.feeds.map((feed) => (
                  <a
                    href={`${site.url}${feed.url}`}
                    class="feeds__link"
                    target="_blank"
                  >
                    {feed.title.toLowerCase()}{" "}
                    <Icon name="external-link" classes="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section class="feeds__section">
        <SectionHeader title="topic feeds" level={2} />
        <div class="feeds__list">
          {allTags.length > 0 ? (
            allTags.map((tag) => {
              const slug = slugify(tag);
              const count = search.pages(`'${tag}'`).length;
              return (
                <div class="feeds__row">
                  <div class="feeds__tags">
                    <Tag content={tag} href={`/tags/${slug}/`} />
                    <span class="feeds__count">{count} entries</span>
                  </div>
                  <div class="feeds__actions">
                    <a
                      href={`${site.url}/tags/${slug}.atom`}
                      class="feeds__link"
                      target="_blank"
                    >
                      atom <Icon name="external-link" classes="w-3 h-3" />
                    </a>
                    <a
                      href={`${site.url}/tags/${slug}.json`}
                      class="feeds__link"
                      target="_blank"
                    >
                      json <Icon name="external-link" classes="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })
          ) : (
            <EmptyState
              icon="tag"
              title="no topics found"
              description="tags will appear here once you add them to your content"
            />
          )}
        </div>
      </section>
    </div>
  );
}
