import WebmentionItem, { type SanitizedWebmention } from "./WebmentionItem.tsx";

export interface WebmentionCommentsProps {
  mentions: SanitizedWebmention[];
}

export default function WebmentionComments({
  mentions,
}: WebmentionCommentsProps) {
  const comments = mentions.filter(
    (m) => m["wm-property"] !== "like-of" && m["wm-property"] !== "repost-of",
  );

  return (
    <div class="webmentions-comments">
      {comments.length > 0 && (
        <div class="webmentions-comments__list">
          <ol class="webmentions-comments__items">
            {comments.map((mention) => (
              <li class="webmentions-comments__item">
                <WebmentionItem webmention={mention} />
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
