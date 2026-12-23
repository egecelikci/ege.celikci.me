import { filters } from "../../../_config/filters.ts";
import { lumeHelper } from "../../../lib/lume-helpers.ts";
import type { Webmention } from "../../types/index.ts";
import Icon from "../base/Icon.tsx";

export type SanitizedWebmention = Webmention & {
  content?: (NonNullable<Webmention["content"]> & { value?: string }) | null;
};

export interface WebmentionItemProps {
  webmention: SanitizedWebmention;
}

export default function WebmentionItem({ webmention }: WebmentionItemProps) {
  const formatDate = lumeHelper("date");
  const isOwn = filters.isOwnWebmention(webmention);
  const author = webmention.author;
  const action =
    webmention["wm-property"] === "in-reply-to"
      ? "replied"
      : webmention["wm-property"] === "mention-of"
        ? "mentioned"
        : "interacted";

  return (
    <div
      id={`webmention-${webmention["wm-id"]}`}
      class={
        isOwn
          ? "u-comment h-cite webmention-item webmention-item--own"
          : "u-comment h-cite webmention-item"
      }
    >
      <div class="webmention-item__header">
        <div class="webmention-item__author p-author h-card">
          <div class="webmention-item__avatar">
            {author?.photo ? (
              <img
                class="u-photo"
                src={author.photo}
                alt={author.name ?? ""}
                width="32"
                height="32"
                loading="lazy"
              />
            ) : (
              <div class="webmention-item__avatar-fallback">
                <Icon name="user" classes="w-4 h-4" />
              </div>
            )}
          </div>

          <div class="webmention-item__author-text">
            <a
              class="webmention-item__author-name p-name u-url"
              href={author?.url ?? undefined}
              target="_blank"
              rel="ugc nofollow"
            >
              {author?.name}
            </a>
            <div class="webmention-item__action">{action}</div>
          </div>
        </div>

        {webmention.published && (
          <time
            class="webmention-item__date dt-published"
            datetime={webmention.published}
          >
            {formatDate(webmention.published, "dd MMM yyyy")}
          </time>
        )}
      </div>

      {/* `content.value` is sanitized by `xss()` in `filters.webmentionsByUrl`. */}
      <div
        class="webmention-item__content e-content markdown"
        dangerouslySetInnerHTML={{ __html: webmention.content?.value ?? "" }}
      />
    </div>
  );
}
