import type { Webmention } from "../../types/index.ts";
import Icon from "../base/Icon.tsx";

export interface WebmentionFacesProps {
  mentions: Webmention[];
}

export default function WebmentionFaces({ mentions }: WebmentionFacesProps) {
  const interactions = mentions.filter(
    (m) => m["wm-property"] === "like-of" || m["wm-property"] === "repost-of",
  );
  if (interactions.length === 0) return null;

  return (
    <div class="wm-faces">
      <div class="wm-faces__stack">
        {interactions.map((mention) => (
          <div class="wm-face" title={mention.author?.name ?? undefined}>
            <div class="wm-face__img-wrap">
              {mention.author?.photo ? (
                <img
                  src={mention.author.photo}
                  alt={mention.author.name ?? ""}
                  width="48"
                  height="48"
                  loading="lazy"
                  decoding="async"
                  class="wm-face__img"
                />
              ) : (
                <div class="wm-face__placeholder">
                  <Icon name="user" />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
