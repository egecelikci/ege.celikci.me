import EmptyState from "../../_components/base/EmptyState.tsx";
import Icon from "../../_components/base/Icon.tsx";
import EventCalendar from "../../_components/features/EventCalendar.tsx";
import PageFooter from "../../_components/layout/PageFooter.tsx";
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
        <Icon name="arrow-right" classes="w-3 h-3 stroke-1.5" />
      </span>
    </a>
  ) : undefined;

  const footerActions = (
    <div class="event-actions">
      <div class="event-actions__bar">
        <a href="/events/contribute/" class="btn-minimal">
          <Icon name="plus-circle" catalog="lucide" classes="w-4 h-4" />
          <span>How to contribute to events</span>
        </a>

        <a href={`webcal://${site.host}/events.ics`} class="btn-minimal">
          <Icon name="calendar-plus" catalog="lucide" classes="w-4 h-4" />
          <span>Subscribe to calendar</span>
        </a>

        {hasPast && (
          <a href="/events/archive/" class="btn-minimal">
            <span>View Past Events Archive</span>
            <span class="event-actions__arrow">
              <Icon name="arrow-right" classes="w-4 h-4" />
            </span>
          </a>
        )}
      </div>
    </div>
  );

  return (
    <>
      {upcoming.length > 0 ? (
        <EventCalendar
          events={upcoming}
          title="Upcoming"
          titleRight={pastLink}
        />
      ) : (
        <div class="event-empty">
          <EmptyState
            icon="calendar-x"
            title="No upcoming events found"
            description="There are currently no events listed for İzmir in the database."
          />
        </div>
      )}

      <PageFooter footerExtension={footerActions} />
    </>
  );
}
