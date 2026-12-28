import Icon from "../base/Icon.tsx";

export interface VideoCredit {
  role: string;
  name: string;
  url?: string;
}

export interface VideoProps {
  id?: string;
  src?: string;
  title?: string;
  credits?: VideoCredit[];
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

      {credits && credits.length > 0 && (
        <div class="media-credits media-credits--card">
          {credits.map((credit) => (
            <div class="media-credits__row">
              <span class="media-credits__label">{credit.role}</span>
              {credit.url ? (
                <a
                  href={credit.url}
                  target="_blank"
                  class="media-credits__name"
                >
                  {credit.name}
                </a>
              ) : (
                <span class="media-credits__name">{credit.name}</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
