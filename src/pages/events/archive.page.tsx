import type { EnrichedMBEvent } from "../../../lib/events.ts";
import EmptyState from "../../_components/base/EmptyState.tsx";
import EventCard from "../../_components/features/EventCard.tsx";
import SectionHeader from "../../_components/ui/SectionHeader.tsx";

export const title = "Events Archive";
export const description = "Past music events in İzmir.";
export const searchable = false;
export const prose = false;
export const navigation = {
  parent: "/events/",
  parentTitle: "events in İzmir",
};

export default function EventsArchivePage({ mb_events }: Lume.Data) {
  const past = mb_events?.past ?? [];
  if (past.length === 0) {
    return (
      <div class="event-empty">
        <EmptyState
          title="no past events found"
          description="the archive is currently empty"
        />
      </div>
    );
  }

  const eventsByYear = new Map<string, EnrichedMBEvent[]>();
  for (const event of past) {
    if (!event.beginDate) continue;
    const d = new Date(event.beginDate);
    if (Number.isNaN(d.getTime())) continue;
    const year = String(d.getFullYear());
    const bucket = eventsByYear.get(year);
    if (bucket) bucket.push(event);
    else eventsByYear.set(year, [event]);
  }

  const sortedYears = [...eventsByYear.keys()].sort((a, b) =>
    b.localeCompare(a),
  );

  return (
    <section class="event-archive">
      <div class="event-archive__years">
        {sortedYears.map((year) => {
          const yearEvents = eventsByYear.get(year) ?? [];
          return (
            <div class="event-archive__year">
              <SectionHeader
                title={year}
                variant="large"
                rightContent={
                  <span class="typography-label text-text-muted">
                    {yearEvents.length}
                  </span>
                }
              />
              <div class="event-grid">
                {yearEvents.map((event) => (
                  <EventCard event={event} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
