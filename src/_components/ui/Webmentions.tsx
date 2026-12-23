import { lumeHelper } from "../../../lib/lume-helpers.ts";
import { formatAuthorName } from "../../../lib/webmentions.ts";
import type { Webmention } from "../../types/index.ts";

export type SanitizedWebmention = Webmention & {
  content?: (NonNullable<Webmention["content"]> & { value?: string }) | null;
};

export interface WebmentionsProps {
  mentions: SanitizedWebmention[];
}

function dedupeByAuthor(
  mentions: SanitizedWebmention[],
): SanitizedWebmention[] {
  const seen = new Set<string>();
  const result: SanitizedWebmention[] = [];
  for (const m of mentions) {
    const key = m.author?.url || m.author?.name || String(m["wm-id"]);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(m);
  }
  return result;
}

function ReactionGroup({
  label,
  items,
}: {
  label: string;
  items: SanitizedWebmention[];
}) {
  if (items.length === 0) return null;
  return (
    <div class="webmentions__group">
      <dt class="webmentions__label">{label}</dt>
      <dd class="webmentions__names">
        {items.map((mention, i) => {
          const name = formatAuthorName(mention.author);
          const href = mention.author?.url || mention["wm-source"];
          return (
            <>
              {i > 0 && ", "}
              {href ? (
                <a href={href} target="_blank" rel="ugc nofollow">
                  {name}
                </a>
              ) : (
                <span>{name}</span>
              )}
            </>
          );
        })}
      </dd>
    </div>
  );
}

export default function Webmentions({ mentions }: WebmentionsProps) {
  const formatDate = lumeHelper("date");
  const likes = dedupeByAuthor(
    mentions.filter((m) => m["wm-property"] === "like-of"),
  );
  const reposts = dedupeByAuthor(
    mentions.filter((m) => m["wm-property"] === "repost-of"),
  );
  const comments = mentions.filter(
    (m) => m["wm-property"] !== "like-of" && m["wm-property"] !== "repost-of",
  );

  if (likes.length === 0 && reposts.length === 0 && comments.length === 0) {
    return null;
  }

  return (
    <div id="interactions" class="webmentions">
      {(likes.length > 0 || reposts.length > 0) && (
        <dl class="webmentions__reactions">
          <ReactionGroup label="liked by" items={likes} />
          <ReactionGroup label="reposted by" items={reposts} />
        </dl>
      )}

      {comments.length > 0 && (
        <ol class="webmentions__comments">
          {comments.map((mention) => {
            const name = formatAuthorName(mention.author);
            const href = mention.author?.url || mention["wm-source"];
            const action =
              mention["wm-property"] === "in-reply-to"
                ? "replied"
                : mention["wm-property"] === "mention-of"
                  ? "mentioned"
                  : "interacted";

            return (
              <li
                id={`webmention-${mention["wm-id"]}`}
                class="u-comment h-cite webmentions__item"
              >
                <div class="webmentions__item-header">
                  <span class="p-author h-card">
                    {href ? (
                      <a
                        class="webmentions__author p-name u-url"
                        href={href}
                        target="_blank"
                        rel="ugc nofollow"
                      >
                        {name}
                      </a>
                    ) : (
                      <span class="webmentions__author p-name">{name}</span>
                    )}{" "}
                    <span class="webmentions__action">{action}</span>
                  </span>

                  {mention.published && (
                    <time
                      class="webmentions__date dt-published"
                      datetime={mention.published}
                    >
                      {formatDate(mention.published, "dd MMM yyyy")}
                    </time>
                  )}
                </div>

                {/* `content.value` is sanitized by `xss()` in `filters.webmentionsByUrl`. */}
                <div
                  class="webmentions__body e-content markdown"
                  dangerouslySetInnerHTML={{
                    __html: mention.content?.value ?? "",
                  }}
                />
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
