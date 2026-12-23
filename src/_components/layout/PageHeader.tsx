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
          {formatDate(pageDate, "dd LLL yyyy HH:mm")}
          {edited && updated && (
            <>
              {" • "}
              <span class="text-secondary opacity-80">
                edited {formatDate(updated, "dd MMM yyyy")}
              </span>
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

  const displayTitle = type === "note" && !title ? "note" : title;

  return (
    <section class="page-header">
      <div class="page-header__body">
        {alternates && alternates.length > 1 && (
          <div class="page-header__nav page-header__nav--actions">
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
        >
          {displayTitle}
          <span class="page-header__period">.</span>
        </h1>

        {subtitleNode && (
          <div
            class="page-header__subtitle"
            itemprop={isDescription ? "description" : undefined}
          >
            {subtitleNode}
          </div>
        )}

        {tags && tags.length > 0 && (
          <div class="page-header__tags">
            {tags.map((t) => (
              <Tag content={t} href={`/tags/${slugify(t)}/`} />
            ))}
          </div>
        )}

        {links && links.length > 0 && <LinkLine items={links} />}
      </div>
    </section>
  );
}
