import type { PageLink } from "../../../_config/types.ts";
import { lumeHelper } from "../../../lib/lume-helpers.ts";
import Tag from "../base/Tag.tsx";
import LanguageSwitcher from "./LanguageSwitcher.tsx";
import LinkLine from "./LinkLine.tsx";

export interface PageHeaderProps {
  title?: string;
  subtitle?: string;
  description?: string;
  type?: string;
  date?: Date | string;
  edited?: boolean;
  updated?: Date | string;
  tag?: string;
  tags?: string[];
  links?: PageLink[];
  alternates?: Lume.Data["alternates"];
  lang?: string;
  search: Lume.Data["search"];
  searchable?: boolean;
}

export default function PageHeader({
  title,
  subtitle,
  description,
  type,
  date: pageDate,
  edited,
  updated,
  tag,
  tags,
  links,
  alternates,
  lang,
  search,
  searchable,
}: PageHeaderProps) {
  const formatDate = lumeHelper("date");
  const slugify = lumeHelper("slugify");

  const rawSubtitle = subtitle || description;
  let subtitleNode: JSX.Children = rawSubtitle ?? null;
  let isDescription = Boolean(rawSubtitle);

  if (!subtitle) {
    if (type === "note" && pageDate) {
      subtitleNode = (
        <>
          {formatDate(pageDate, "dd MMM yyyy HH:mm")}
          {edited && updated && (
            <>
              {" • "}
              edited {formatDate(updated, "dd MMM yyyy")}
            </>
          )}
        </>
      );
      isDescription = false;
    } else if (type === "tag" && tag) {
      const count = search.pages(`'${tag}' type!=index`, "date=desc").length;
      subtitleNode = `${count} ${count === 1 ? "item" : "items"}`;
      isDescription = false;
    }
  }

  const isUntitledNote = type === "note" && !title;
  const displayTitle = isUntitledNote ? "note" : title;

  return (
    <section
      class="page-header"
      data-pagefind-body={searchable ? true : undefined}
    >
      <div class="page-header__body">
        {alternates && alternates.length > 1 && (
          <div
            class="page-header__nav page-header__nav--actions"
            data-pagefind-ignore
          >
            <LanguageSwitcher alternates={alternates} lang={lang} />
          </div>
        )}

        <h1
          class={
            type === "tag"
              ? "page-header__title p-name page-header__title--tag"
              : "page-header__title p-name"
          }
          itemprop="name"
          data-pagefind-ignore={isUntitledNote ? "" : undefined}
        >
          {displayTitle}
          <span
            class="page-header__period"
            aria-hidden="true"
            data-pagefind-ignore
          >
            .
          </span>
        </h1>

        {subtitleNode && (
          <div
            class="page-header__subtitle"
            itemprop={isDescription ? "description" : undefined}
            data-pagefind-ignore={type === "note" ? "" : undefined}
          >
            {subtitleNode}
          </div>
        )}

        {tags && tags.length > 0 && (
          <div class="page-header__tags" data-pagefind-ignore>
            {tags.map((t) => (
              <Tag content={t} href={`/tags/${slugify(t)}/`} />
            ))}
          </div>
        )}

        {links && links.length > 0 && (
          <LinkLine items={links} attributes={{ "data-pagefind-ignore": "" }} />
        )}
      </div>
    </section>
  );
}
