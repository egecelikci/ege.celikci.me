import { filters } from "../../../_config/filters.ts";
import { lumeHelper } from "../../../lib/lume-helpers.ts";
import author from "../../_data/author.ts";
import Search, {
  type SearchProps,
} from "../../_components/features/Search.tsx";
import Container from "../../_components/layout/Container.tsx";
import LinkLine from "../../_components/layout/LinkLine.tsx";
import PageFooter from "../../_components/layout/PageFooter.tsx";
import PageHeader from "../../_components/layout/PageHeader.tsx";
import Note from "../../_components/ui/Note.tsx";
import TagDetail from "../../_components/ui/TagDetail.tsx";
import type { SanitizedWebmention } from "../../_components/ui/Webmentions.tsx";

export const layout = "layouts/base.tsx";

type SearchBarConfig = Omit<SearchProps, "compId"> & {
  id?: string;
};

type PageLayoutData = Lume.Data & {
  hide_title?: boolean;
  subtitle?: string;
  search_bar?: SearchBarConfig;
  container_width?: string;
  show_webmentions?: boolean;
  syndication?: Record<string, string>;
  footerExtension?: string | JSX.Children;
};

export default function PageLayout(data: PageLayoutData) {
  const {
    title,
    subtitle,
    description,
    type,
    date,
    edited,
    updated,
    url,
    tag,
    tags,
    links,
    alternates,
    lang,
    search,
    images,
    content,
    children,
    backlinks,
    outgoing,
    stats,
    webmentions,
    syndication,
    searchable,
    prose,
    hide_title,
    search_bar,
    container_width = "narrow",
    show_webmentions,
    footerExtension,
    comp,
  } = data;

  const formatDate = lumeHelper("date");
  const isProseArticle = type !== "note" && prose !== false;
  const Wrapper = isProseArticle ? "article" : "div";

  const wrapperClasses = [
    isProseArticle && "h-entry markdown",
    "page-content",
    hide_title === true && "page-content--bare",
  ]
    .filter(Boolean)
    .join(" ");

  // Link lines: the doc graph read backwards (incoming) and forwards (outgoing).
  const showLinkLines =
    ((backlinks?.length ?? 0) > 0 || (outgoing?.length ?? 0) > 0) &&
    type !== "tag" &&
    type !== "index" &&
    prose !== false;

  const mentionsData: SanitizedWebmention[] =
    show_webmentions && webmentions
      ? (filters.webmentionsByUrl(
          webmentions.children,
          url,
          syndication,
        ) as SanitizedWebmention[])
      : [];

  const isSearchable = searchable !== false;
  const pagefindType =
    type === "note" ? "note" : type === "event" ? "event" : "page";
  const isoItemDate =
    (type === "note" || type === "event") && date
      ? formatDate(date, "yyyy-MM-dd")
      : undefined;
  const tagList = Array.isArray(tags) ? tags : tags ? [tags] : undefined;

  return (
    <Container width={container_width} classes="page-body">
      {hide_title !== true && (
        <PageHeader
          title={title}
          subtitle={subtitle}
          description={description}
          type={type}
          date={date}
          edited={edited}
          updated={updated}
          tag={tag}
          tags={tagList}
          links={links}
          alternates={alternates}
          lang={lang}
          search={search}
          searchable={isSearchable}
        />
      )}

      {search_bar && (
        <div class="page-search" data-pagefind-ignore>
          <Search
            compId={search_bar.id || "page-search"}
            placeholder={search_bar.placeholder}
            mode={search_bar.mode}
            classes={search_bar.classes}
          />
        </div>
      )}

      <Wrapper
        class={wrapperClasses}
        data-pagefind-body={isSearchable ? true : undefined}
      >
        {isSearchable && (
          <>
            <span data-pagefind-meta={`type:${pagefindType}`} class="sr-only" />
            {isoItemDate && (
              <span
                data-pagefind-meta={`date:${isoItemDate}`}
                data-pagefind-sort={`date:${isoItemDate}`}
                class="sr-only"
              />
            )}
            {lang && lang !== "en" && (
              <span data-pagefind-meta={`lang:${lang}`} class="sr-only" />
            )}
            {tagList && tagList.length > 0 && (
              <span
                data-pagefind-meta={`tags:${tagList.slice(0, 3).join(",")}`}
                class="sr-only"
              />
            )}
            {type === "note" && images && images.length > 0 && (
              <span
                data-pagefind-meta={`photos:${images.length}`}
                class="sr-only"
              />
            )}
            {type === "note" && !title && (
              <>
                <span
                  data-pagefind-meta={`title:${filters.noteTitle({ title, date })}`}
                  class="sr-only"
                />
                <span data-pagefind-meta="untitled:true" class="sr-only" />
              </>
            )}
          </>
        )}

        {type === "note" ? (
          <Note
            note={{
              url,
              date,
              title,
              tags: tagList,
              images,
              content: typeof content === "string" ? content : undefined,
            }}
            comp={comp}
          />
        ) : type === "tag" && tag ? (
          <TagDetail tag={tag} search={search} comp={comp} />
        ) : (
          <div class={prose !== false ? "e-content" : ""}>{children}</div>
        )}

        {showLinkLines && (
          <>
            <hr />
            {backlinks && backlinks.length > 0 && (
              <LinkLine
                items={backlinks}
                label="incoming"
                icon="arrow-down-left"
                attributes={{ "data-pagefind-ignore": "" }}
              />
            )}
            {outgoing && outgoing.length > 0 && (
              <LinkLine
                items={outgoing}
                label="outgoing"
                icon="arrow-up-right"
                attributes={{ "data-pagefind-ignore": "" }}
              />
            )}
          </>
        )}

        {isSearchable && tagList && tagList.length > 0 && (
          <span class="sr-only">{tagList.join(" ")}</span>
        )}

        <div class="p-author h-card hidden" data-pagefind-ignore="">
          <a href="/" class="u-url p-name">
            {author.name}
          </a>
        </div>
      </Wrapper>

      <PageFooter
        footerExtension={footerExtension}
        show_webmentions={show_webmentions}
        interactions={mentionsData}
        stats={stats}
        syndication={syndication}
      />
    </Container>
  );
}
