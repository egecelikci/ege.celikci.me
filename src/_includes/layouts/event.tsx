import { NON_PERFORMER_ROLES } from "../../../lib/events.ts";
import { getLinkInfo } from "../../../lib/links.ts";
import { lumeHelper } from "../../../lib/lume-helpers.ts";
import Icon from "../../_components/base/Icon.tsx";
import Gallery, { type GalleryImage } from "../../_components/ui/Gallery.tsx";
import Media from "../../_components/ui/Media.tsx";
import SectionHeader from "../../_components/ui/SectionHeader.tsx";
import Setlist from "../../_components/ui/Setlist.tsx";
import Video, { type VideoCredit } from "../../_components/ui/Video.tsx";

export const layout = "layouts/page.tsx";
export const extraStyles = ["leaflet"];

interface EventCredit {
  name?: string;
  url?: string;
  role: string;
}

type EventLayoutData = Lume.Data & {
  gallery?: GalleryImage[];
  posterCredits?: EventCredit[];
  videoCredits?: EventCredit[];
};

export default function EventLayout({
  event,
  gallery,
  posterCredits,
  videoCredits,
}: EventLayoutData) {
  if (!event) return null;

  const formatDate = lumeHelper("date");
  // Local posters only; see EventCard.tsx for why remote URLs are not rendered.
  const posterImages = event.imagePath
    ? [{ src: event.imagePath, alt: event.name }]
    : [];

  const relations = event.relations ?? [];
  const artistRels = relations.filter(
    (r) =>
      r["target-type"] === "artist" &&
      r.artist &&
      !NON_PERFORMER_ROLES.includes(r.type),
  );
  const venueRel = relations.find(
    (r) => r["target-type"] === "place" && r.place,
  );
  const urlRels = relations.filter(
    (r) =>
      r["target-type"] === "url" &&
      r.url?.resource &&
      !r.url.resource.includes("instagram.com"),
  );

  const igUrls = event.local?.instagram_url
    ? Array.isArray(event.local.instagram_url)
      ? event.local.instagram_url
      : [event.local.instagram_url]
    : [];

  const resolvedVideoCredits: VideoCredit[] = (videoCredits ?? []).filter(
    (c): c is VideoCredit => Boolean(c.name),
  );

  const coords = venueRel?.place?.coordinates;
  const mapLinks = coords
    ? [
        {
          label: "Native App",
          icon: "navigation",
          href: `geo:${coords.latitude},${coords.longitude}?q=${coords.latitude},${coords.longitude}(${encodeURIComponent(venueRel?.["target-credit"] || venueRel?.place?.name || "")})`,
          external: false,
        },
        {
          label: "OpenStreetMap",
          icon: "map",
          href: `https://www.openstreetmap.org/?mlat=${coords.latitude}&mlon=${coords.longitude}`,
          external: true,
        },
        {
          label: "Google Maps",
          icon: "map-pin",
          href: `https://maps.google.com/maps?q=${coords.latitude},${coords.longitude}`,
          external: true,
        },
      ]
    : [];

  return (
    <>
      <div class="event-page">
        <div class="event-page__grid">
          <div class="event-page__content">
            <section class="event-page__header">
              {event.isCustomTitle && event.displayTitle && (
                <p class="event-page__custom-title">{event.displayTitle}</p>
              )}

              {event.disambiguation && (
                <p class="event-page__disambiguation">{event.disambiguation}</p>
              )}

              {event.labels && event.labels.length > 0 && (
                <div class="event-page__organizers">
                  {event.labels.map(
                    (labelRel) =>
                      labelRel.label && (
                        <div class="event-page__organizer">
                          <SectionHeader title="Presented by" />
                          <a
                            href={`https://musicbrainz.org/label/${labelRel.label.id}`}
                            class="event-page__organizer-name event-page__entity-link"
                          >
                            {labelRel["target-credit"] || labelRel.label.name}
                          </a>
                        </div>
                      ),
                  )}
                </div>
              )}

              <div class="event-page__meta-row">
                <div class="event-page__meta-col">
                  <SectionHeader title="Date & Time" />
                  <div class="event-page__meta-value">
                    {event.beginDate ? (
                      <>
                        {formatDate(event.beginDate, "EEE, MMM dd")}
                        {event.time && (
                          <>
                            {" "}
                            <span class="event-page__meta-time">
                              {event.time}
                            </span>
                          </>
                        )}
                      </>
                    ) : (
                      "TBA"
                    )}
                  </div>
                </div>

                {event.local?.price && (
                  <div class="event-page__meta-col event-page__meta-col--fee">
                    <SectionHeader title="Entry Fee" />
                    <div class="event-page__meta-value event-page__meta-value--fee">
                      {event.local.price}
                    </div>
                  </div>
                )}
              </div>

              {event.local?.description && (
                <div class="event-page__description markdown">
                  {event.local.description}
                </div>
              )}

              {event.local?.video && (
                <div class="event-page__video">
                  <Video
                    src={event.local.video.src}
                    title={event.local.video.title}
                    credits={resolvedVideoCredits}
                  />
                </div>
              )}
            </section>

            <div class="event-page__lineup">
              <section class="event-page__section">
                <SectionHeader title="Lineup" />
                {artistRels.length > 0 ? (
                  <ul class="event-page__artist-list">
                    {artistRels.map(
                      (rel) =>
                        rel.artist && (
                          <li class="event-page__artist">
                            <div class="event-page__artist-name">
                              <a
                                href={`https://musicbrainz.org/artist/${rel.artist.id}`}
                                class="event-page__entity-link"
                              >
                                {rel["target-credit"] || rel.artist.name}
                              </a>
                            </div>
                            <span class="event-page__artist-role typography-label">
                              {rel.type}
                            </span>
                          </li>
                        ),
                    )}
                  </ul>
                ) : (
                  <p class="event-page__tba">Lineup TBA</p>
                )}
              </section>

              {event.setlist && (
                <section class="event-page__section">
                  <SectionHeader title="Setlist" />
                  <Setlist content={event.setlist} />
                </section>
              )}
            </div>
          </div>

          <aside class="event-page__sidebar">
            {posterImages.length > 0 && (
              <div>
                <Media
                  images={posterImages}
                  aspect="auto"
                  card
                  sizes="(max-width: 48rem) 100vw, 20rem"
                  eager
                />

                {posterCredits && posterCredits.length > 0 && (
                  <div class="media-credits media-credits--poster">
                    {posterCredits.map((credit) => (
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
            )}

            <section class="event-page__section">
              <SectionHeader title="Venue" />
              {venueRel?.place ? (
                <div class="event-page__venue-body">
                  <div class="event-page__venue-header">
                    <div class="event-page__venue-name">
                      <a
                        href={`https://musicbrainz.org/place/${venueRel.place.id}`}
                        class="event-page__entity-link"
                      >
                        {event.venueName}
                      </a>
                    </div>
                    {venueRel.place.address && (
                      <p class="event-page__venue-address">
                        {venueRel.place.address}
                      </p>
                    )}
                  </div>

                  {coords && (
                    <div class="event-page__map">
                      <div class="event-page__map-square">
                        <div
                          class="venue-map"
                          data-lat={coords.latitude}
                          data-lng={coords.longitude}
                          data-name={event.venueName}
                        />
                        <div class="event-page__map-overlay" />
                      </div>

                      <details class="event-page__map-nav">
                        <summary
                          class="event-page__map-trigger"
                          aria-label={`Get directions to ${event.venueName}`}
                        >
                          <Icon
                            name="compass"
                            catalog="lucide"
                            classes="w-4 h-4"
                          />
                          <span class="typography-sublabel">Directions</span>
                        </summary>

                        <div
                          class="event-page__map-menu menu menu--divided"
                          role="menu"
                        >
                          {mapLinks.map((link) => (
                            <a
                              href={link.href}
                              target={link.external ? "_blank" : undefined}
                              class="menu__item"
                              role="menuitem"
                            >
                              <Icon
                                name={link.icon}
                                catalog="lucide"
                                classes="w-4 h-4"
                              />
                              <span class="typography-sublabel">
                                {link.label}
                              </span>
                            </a>
                          ))}
                        </div>
                      </details>
                    </div>
                  )}
                </div>
              ) : (
                <p class="event-page__tba">Venue TBA</p>
              )}
            </section>

            <div class="event-page__actions">
              <div class="event-page__actions-links">
                {igUrls.map((igUrl, index) => (
                  <a
                    href={igUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn-minimal"
                  >
                    <Icon
                      name="instagram"
                      catalog="simpleicons"
                      classes="w-4 h-4"
                    />
                    {igUrls.length > 1
                      ? `Instagram Post #${index + 1}`
                      : "Instagram Post"}
                  </a>
                ))}

                {urlRels.map((rel) => {
                  const resource = rel.url?.resource;
                  if (!resource) return null;
                  const info = getLinkInfo(rel.type, resource);
                  return (
                    <a
                      href={resource}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn-minimal"
                    >
                      <Icon
                        name={info.icon}
                        catalog={info.catalog}
                        classes="w-4 h-4"
                      />
                      {info.label}
                    </a>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>

        {gallery && gallery.length > 0 && (
          <section class="event-page__gallery">
            <SectionHeader title="Photographs" />
            <Gallery images={gallery} />
          </section>
        )}
      </div>

      {event.beginDate && (
        <span
          data-pagefind-meta={`date:${formatDate(event.beginDate, "yyyy-MM-dd")}`}
          class="sr-only"
        />
      )}
    </>
  );
}
