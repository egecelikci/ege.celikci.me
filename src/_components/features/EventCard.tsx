import { type EnrichedMBEvent, extractArtists } from "../../../lib/events.ts";
import { lumeHelper } from "../../../lib/lume-helpers.ts";
import EmptyState from "../base/EmptyState.tsx";
import ListingFooter from "../ui/ListingFooter.tsx";

export interface EventCardProps {
  event: EnrichedMBEvent;
}

export default function EventCard({ event }: EventCardProps) {
  const formatDate = lumeHelper("date");
  const isPast = !event.isUpcoming;
  // Only the local poster is rendered: a remote URL here would be fetched at build time, so a flaky Event Art Archive would fail the build.
  const posterUrl = event.imagePath;
  const isCustomTitle = event.isCustomTitle ?? false;
  const displayTitle = event.displayTitle || event.name || "Event";

  const artistNames = (event.relations ?? [])
    .filter((r) => r["target-type"] === "artist")
    .map((r) => r["target-credit"] || r.artist?.name)
    .filter(Boolean)
    .join(" ");

  const performers = extractArtists(event.relations);
  const cardClass = [
    "event-card ledger-card",
    isPast ? "event-card--past" : "event-card--upcoming",
    isCustomTitle && "event-card--custom-title",
  ]
    .filter(Boolean)
    .join(" ");

  const searchData = [displayTitle, artistNames, event.type]
    .filter(Boolean)
    .join(" ");

  return (
    <a
      href={`/event/${event.id}/`}
      id={`ev-${event.id}`}
      data-search-item
      data-search-data={searchData}
      class={cardClass}
    >
      <div class="event-card__poster">
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={displayTitle}
            class="event-card__poster-image"
            loading="lazy"
          />
        ) : (
          <EmptyState
            icon="image"
            title="No poster"
            size="sm"
            classes="empty-state--fill"
          />
        )}
      </div>

      <div class="event-card__content">
        <div class="event-card__stack">
          <div class="event-card__headline">
            {isCustomTitle && <h3 class="event-card__title">{event.name}</h3>}
            {event.relations && event.relations.length > 0 && (
              <div class="event-card__lineup">
                {performers.map((name, index) => (
                  <>
                    <span>{name}</span>
                    {index < performers.length - 2
                      ? ", "
                      : index === performers.length - 2
                        ? " & "
                        : null}
                  </>
                ))}
              </div>
            )}
          </div>

          <div class="event-card__date-row">
            <time class="event-card__date">
              {event.beginDate
                ? formatDate(event.beginDate, "EEE, MMM dd")
                : "TBA"}
            </time>
            {event.time && (
              <>
                <div class="event-card__dot" />
                <span class="event-card__time">{event.time}</span>
              </>
            )}
          </div>
        </div>

        <ListingFooter
          compact
          leftText={event.type || "event"}
          text="details"
        />
      </div>
    </a>
  );
}
