import type { EnrichedMBEvent } from "../../../lib/events.ts";
import SectionHeader from "../ui/SectionHeader.tsx";
import EventCard from "./EventCard.tsx";

export interface EventCalendarProps {
  events?: EnrichedMBEvent[];
  titleRight?: string | JSX.Children;
}

export default function EventCalendar({
  events = [],
  titleRight,
}: EventCalendarProps) {
  const eventsByMonth = new Map<
    string,
    { label: string; events: EnrichedMBEvent[] }
  >();

  for (const event of events) {
    if (!event.beginDate) continue;
    const d = new Date(event.beginDate);
    if (Number.isNaN(d.getTime())) continue;

    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    let bucket = eventsByMonth.get(monthKey);
    if (!bucket) {
      bucket = {
        label: d.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        }),
        events: [],
      };
      eventsByMonth.set(monthKey, bucket);
    }
    bucket.events.push(event);
  }

  const sortedMonths = Array.from(eventsByMonth.entries()).sort((a, b) =>
    a[0].localeCompare(b[0]),
  );

  if (sortedMonths.length === 0) return null;

  return (
    <section class="event-calendar">
      <div class="event-calendar__months">
        {sortedMonths.map(([, monthData], index) => (
          <div class="event-calendar__month">
            <SectionHeader
              title={monthData.label}
              variant="large"
              rightContent={index === 0 ? titleRight : undefined}
            />
            <div class="event-calendar__grid">
              {monthData.events.map((event) => (
                <EventCard event={event} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
