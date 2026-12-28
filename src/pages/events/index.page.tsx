import EmptyState from "../../_components/base/EmptyState.tsx";
import Icon from "../../_components/base/Icon.tsx";
import EventCalendar from "../../_components/features/EventCalendar.tsx";
import LinkLine, {
  type LinkLineItem,
} from "../../_components/layout/LinkLine.tsx";
import site from "../../_data/site.ts";

export const title = "events in İzmir";
export const description = "music events in İzmir";
export const searchable = false;
export const noindex = true;
export const prose = false;
export const links = [
  {
    label: "MusicBrainz",
    url: "https://musicbrainz.org/area/f6a9a62a-23b1-4f2e-b2f0-ac36f113f0b5/events",
  },
  {
    label: "Event Art Archive",
    url: "https://eventartarchive.org/",
  },
];

export default function EventsPage({ mb_events }: Lume.Data) {
  const upcoming = mb_events?.upcoming ?? [];
  const hasPast = (mb_events?.past?.length ?? 0) > 0;

  const pastLink = hasPast ? (
    <a href="/events/archive/" class="precision-link">
      <span>Past</span>
      <span class="reveal-slide-right">
        <Icon name="arrow-right" size={12} classes="stroke-1.5" />
      </span>
    </a>
  ) : undefined;

  const utilityLinks: LinkLineItem[] = [
    {
      label: "contribute",
      url: "/events/contribute/",
      icon: "plus-circle",
    },
    {
      label: "subscribe to calendar",
      url: `webcal://${site.host}/events.ics`,
      icon: "calendar-plus",
    },
    ...(hasPast
      ? [
          {
            label: "past archive",
            url: "/events/archive/",
            icon: "arrow-right",
          },
        ]
      : []),
  ];

  return (
    <>
      {upcoming.length > 0 ? (
        <EventCalendar events={upcoming} titleRight={pastLink} />
      ) : (
        <div class="event-empty">
          <EmptyState
            title="no upcoming events"
            description="There are currently no events listed for İzmir in the database."
          />
        </div>
      )}

      <div class="event-links">
        <LinkLine items={utilityLinks} />
      </div>
    </>
  );
}
