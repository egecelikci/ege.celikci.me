export interface MinifluxEntry {
  title: string;
  url: string;
  feed: string;
  scraper_rules?: string;
  content_rewrite_rules?: string;
}

export interface MinifluxItemProps {
  index: number;
  item: MinifluxEntry;
}

export default function MinifluxItem({ index, item }: MinifluxItemProps) {
  return (
    <article class="miniflux-item">
      <div class="miniflux-item__header">
        <span class="miniflux-item__index">Entry No. {index + 1}</span>
        <h2 class="miniflux-item__title">
          <a href={item.url}>{item.title}</a>
        </h2>
      </div>

      <div class="miniflux-item__source-row">
        <span class="miniflux-item__source-badge">Source</span>
        <code class="miniflux-item__source-code">{item.feed}</code>
      </div>

      <div class="miniflux-item__body">
        {item.scraper_rules && (
          <div>
            <p class="miniflux-item__rule">{item.scraper_rules}</p>
          </div>
        )}
        {item.content_rewrite_rules && (
          <div>
            <p class="miniflux-item__rewrite">{item.content_rewrite_rules}</p>
          </div>
        )}
      </div>
    </article>
  );
}
