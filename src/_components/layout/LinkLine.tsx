import { getLinkInfo } from "../../../lib/links.ts";
import site from "../../_data/site.ts";
import Icon from "../base/Icon.tsx";

export interface LinkLineItem {
  label?: string;
  title?: string;
  url?: string;
  icon?: string;
  catalog?: string;
  relation?: string;
}

export interface LinkLineProps {
  items?: LinkLineItem[];
  label?: string;
  attributes?: Record<string, string | boolean>;
}

/**
 * One line of links, each an icon plus a name.
 * Serves both page `links` (provenance/related) and reverse `backlinks` (`incoming`) so both read identically.
 */
export default function LinkLine({ items, label, attributes }: LinkLineProps) {
  if (!items || items.length === 0) return null;

  const links = items.map((source) => {
    const name = source.label || source.title || "";
    const info = getLinkInfo(name, source.url ?? "");

    if (!source.icon && info.isFallback) {
      console.warn(`[link-line] no icon mapping for "${name}" (${source.url})`);
    }

    // The vocabulary gives icon and catalog as a pair, so an explicit icon with no catalog defaults to lucide rather than borrowing the fallback's catalog.
    return {
      label: name,
      url: source.url,
      relation: source.relation,
      icon: source.icon || info.icon,
      catalog: source.catalog || (source.icon ? "lucide" : info.catalog),
    };
  });

  return (
    <div class="link-line" {...attributes}>
      {label && <span class="link-line__label">{label}</span>}

      {links.map((link) => {
        const inner = (
          <>
            <Icon name={link.icon} catalog={link.catalog} classes="w-4 h-4" />
            <span>
              {link.relation ? `${link.relation} ` : ""}
              {link.label}
            </span>
          </>
        );

        if (!link.url) {
          return <span class="link-line__item">{inner}</span>;
        }

        const isExternal =
          /^https?:\/\//.test(link.url) && !link.url.startsWith(site.url);

        return (
          <a
            class="link-line__item"
            href={link.url}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
          >
            {inner}
          </a>
        );
      })}
    </div>
  );
}
