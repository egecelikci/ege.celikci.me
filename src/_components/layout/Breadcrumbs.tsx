import site from "../../_data/site.ts";

interface Crumb {
  url?: string;
  title?: string;
  slug?: string;
}

export interface BreadcrumbsProps {
  url: string;
  title?: string;
  nav: Lume.Data["nav"];
  navigation?: { parent?: string; parentTitle?: string };
  crumbSuffix?: string;
}

function toCrumb(item: {
  data?: { url?: string; title?: string };
  slug?: string;
}): Crumb {
  return {
    url: item.data?.url,
    title: item.data?.title,
    slug: item.slug,
  };
}

export default function Breadcrumbs({
  url,
  title,
  nav,
  navigation,
  crumbSuffix,
}: BreadcrumbsProps) {
  let items: Crumb[] = nav
    .breadcrumb(url)
    .filter((item) => item.slug !== "en" && item.slug !== "tr")
    .map(toCrumb);

  if (navigation?.parent) {
    let parentTrail = nav.breadcrumb(navigation.parent).map(toCrumb);

    if (parentTrail.length <= 1 && navigation.parent !== "/") {
      const rootNode = nav.breadcrumb("/")[0];
      const manualParentTitle =
        navigation.parentTitle ||
        navigation.parent.split("/").filter(Boolean).pop();
      parentTrail = [
        ...(rootNode ? [toCrumb(rootNode)] : []),
        {
          url: navigation.parent,
          title: manualParentTitle,
          slug: manualParentTitle,
        },
      ];
    }

    const last = items[items.length - 1];
    const current: Crumb =
      last?.url === url
        ? last
        : {
            url,
            title,
            slug: url.split("/").filter(Boolean).pop(),
          };

    items = [...parentTrail, current];
  }

  const trail = items.filter((item) => item.url !== "/");

  return (
    <nav
      aria-label="Breadcrumb"
      class="breadcrumb"
      itemprop="breadcrumb"
      itemscope
      itemtype="https://schema.org/BreadcrumbList"
    >
      <ol class="breadcrumb__list">
        <li
          class="breadcrumb__item"
          itemprop="itemListElement"
          itemscope
          itemtype="https://schema.org/ListItem"
        >
          <meta itemprop="position" content="1" />
          {url === "/" ? (
            <span class="breadcrumb__root" itemprop="name">
              {site.host}
            </span>
          ) : (
            <a href="/" rel="home" class="breadcrumb__root" itemprop="url">
              <span itemprop="name">{site.host}</span>
            </a>
          )}
          {trail.length > 0 && <span class="breadcrumb__sep">/</span>}
        </li>

        {trail.map((item, index) => {
          const isLast = index === trail.length - 1;
          const itemTitle =
            (isLast ? title || item.title : item.title) || item.slug || "page";

          return (
            <li
              class={
                isLast
                  ? "breadcrumb__item breadcrumb__item--current"
                  : "breadcrumb__item"
              }
              itemprop="itemListElement"
              itemscope
              itemtype="https://schema.org/ListItem"
            >
              <meta itemprop="position" content={String(index + 2)} />
              {isLast ? (
                <span
                  class="breadcrumb__current"
                  title={itemTitle}
                  itemprop="name"
                >
                  {itemTitle}
                </span>
              ) : (
                <a
                  href={item.url || "#"}
                  class="breadcrumb__link"
                  itemprop="url"
                >
                  <span itemprop="name">{itemTitle}</span>
                </a>
              )}
              {!isLast && (
                <span class="breadcrumb__sep breadcrumb__sep--faded">/</span>
              )}
            </li>
          );
        })}

        {crumbSuffix && (
          <li class="breadcrumb__item">
            <span class="breadcrumb__sep breadcrumb__sep--faded">#</span>
            {{ __html: crumbSuffix }}
          </li>
        )}
      </ol>
    </nav>
  );
}
