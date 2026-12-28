import "@lumeland/core/types.ts";
import type Searcher from "@lumeland/core/searcher.ts";
import type {
  EnrichedIzmirEvents,
  EnrichedMBEvent,
  LocalEventData,
} from "../lib/events.ts";
import type { IncomingLink } from "../lib/incoming.ts";
import type { PageStats } from "../lib/webmention-stats.ts";
import type { PostImage } from "../plugins/preprocessors/media.ts";
import type { WebmentionFeed } from "../src/types/index.ts";
import type { author, site } from "./metadata.ts";

/** A link a page declares: provenance, a related page, or syndication. */
export interface PageLink {
  label: string;
  url?: string;
  icon?: string;
  catalog?: string;
  /** how the link relates to the page, e.g. "taken at"; rendered inline */
  relation?: string;
}

export interface SiteData {
  site: typeof site;
  author: typeof author;
}

export type WebmentionStats = PageStats;
export type Backlink = IncomingLink;

declare global {
  namespace Lume {
    export interface TypeConfig {
      strict: true;
    }

    export interface GlobalData extends SiteData {
      search: Searcher;
      mb_events: EnrichedIzmirEvents;
      events: Record<string, LocalEventData>;
      stats?: WebmentionStats;
      webmentions?: WebmentionFeed;
      images?: PostImage[];
      title?: string;
      image?: string;
      event?: EnrichedMBEvent;
      description?: string;
      type?: string;
      updated?: Date;
      edited?: boolean;
      coverImage?: string;
      links?: PageLink[];
      alternateFeeds?: Array<{ type: string; url: string; label: string }>;
      tag?: string;
      navigation?: { parent?: string };
      searchable?: boolean;
      noindex?: boolean;
      prose?: boolean;
      /** reverse link index built by plugins/preprocessors/incoming.ts */
      backlinks?: Backlink[];
      /** the pages this one links to, same graph read forwards */
      outgoing?: Backlink[];
      openGraphLayout?: string | false;
    }
  }
}
