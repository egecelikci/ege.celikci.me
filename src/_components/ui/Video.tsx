import Icon from "../base/Icon.tsx";
import MediaCredits, { type MediaCredit } from "./MediaCredits.tsx";

export type VideoCredit = MediaCredit;

export interface VideoProps {
  id?: string;
  src?: string;
  title?: string;
  credits?: MediaCredit[];
}

function resolveEmbed(
  id?: string,
  src?: string,
): { embedUrl: string; providerName: string } | null {
  if (id) {
    return {
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`,
      providerName: "YouTube",
    };
  }
  if (!src) return null;
  if (src.includes("youtube.com")) {
    return { embedUrl: src, providerName: "YouTube" };
  }
  if (src.includes("peertube") || src.includes("v.basspistol.org")) {
    const embedUrl = src.includes("autoplay=1")
      ? src
      : `${src}${src.includes("?") ? "&" : "?"}autoplay=1`;
    return { embedUrl, providerName: "PeerTube" };
  }
  return { embedUrl: src, providerName: "video" };
}

export default function Video({
  id,
  src,
  title = "video",
  credits,
}: VideoProps) {
  const embed = resolveEmbed(id, src);
  if (!embed) return null;

  return (
    <div class="video-block">
      <div class="ledger-card ledger-card--flush">
        {/* Button so keyboards can start it; main.ts builds the iframe from these attributes via DOM APIs. */}
        <button
          type="button"
          class="video-card"
          data-embed-src={embed.embedUrl}
          data-embed-title={title}
        >
          <span class="video-card__title">{title}</span>
          <span class="video-card__play" data-pagefind-ignore>
            <Icon name="play" catalog="lucide" size={16} />
            <span>Click to load video from {embed.providerName}</span>
          </span>
        </button>
      </div>

      <MediaCredits credits={credits} />
    </div>
  );
}
