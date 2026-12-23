import EmptyState from "../_components/base/EmptyState.tsx";
import EntryRow from "../_components/ui/EntryRow.tsx";
import Rail, { type RailItem } from "../_components/ui/Rail.tsx";
import SectionHeader from "../_components/ui/SectionHeader.tsx";

export const title = "notes";
export const description = "ephemeral updates, logs & short form of content";
export const prose = false;
export const searchable = false;
export const noindex = true;
export const navigation = {
  parent: "/",
};

const MONTH_NAMES = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

export default function NotesPage({ search, comp }: Lume.Data) {
  const notes = search.pages<Lume.GlobalData>("type=note", "date=desc");
  if (notes.length === 0) {
    return (
      <div class="notes-index__empty">
        <EmptyState
          icon="message-square"
          title="no notes found"
          description="once you publish a note, it will appear on this timeline"
        />
      </div>
    );
  }

  const byMonth = new Map<string, Lume.Data[]>();
  for (const note of notes) {
    const d = note.date instanceof Date ? note.date : new Date(note.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const bucket = byMonth.get(key);
    if (bucket) bucket.push(note);
    else byMonth.set(key, [note]);
  }

  const monthKeys = [...byMonth.keys()];
  const years = [...new Set(monthKeys.map((k) => k.slice(0, 4)))];

  const railItems: RailItem[] = [];
  for (const year of years) {
    railItems.push({
      target: `year-${year}`,
      text: year,
      variant: "primary",
      year,
      ariaLabel: `notes from ${year}`,
    });
    for (const mk of monthKeys.filter((k) => k.startsWith(`${year}-`))) {
      const monthName = MONTH_NAMES[Number(mk.slice(5)) - 1];
      railItems.push({
        target: mk,
        text: monthName,
        variant: "sub",
        year,
        ariaLabel: `notes from ${monthName} ${year}`,
      });
    }
  }

  return (
    <>
      <Rail label="jump to month" items={railItems} />

      <div class="h-feed notes-index">
        {years.map((year) => {
          const yKeys = monthKeys.filter((k) => k.startsWith(`${year}-`));
          return (
            <section
              class="notes-year"
              id={`year-${year}`}
              data-year={year}
              tabindex={-1}
              aria-labelledby={`year-${year}-title`}
            >
              <SectionHeader
                title={year}
                variant="large"
                id={`year-${year}-title`}
              />
              {yKeys.map((mk) => {
                const monthName = MONTH_NAMES[Number(mk.slice(5)) - 1];
                return (
                  <section
                    class="notes-month"
                    id={mk}
                    data-year={year}
                    tabindex={-1}
                    aria-labelledby={`${mk}-title`}
                  >
                    <SectionHeader
                      title={`${monthName} ${year}`}
                      variant="label"
                      level={3}
                      id={`${mk}-title`}
                    />
                    {(byMonth.get(mk) ?? []).map((item) => (
                      <EntryRow
                        entry={item}
                        showDate
                        hideLabel
                        hideYear
                        titleLevel={3}
                        comp={comp}
                      />
                    ))}
                  </section>
                );
              })}
            </section>
          );
        })}
      </div>
    </>
  );
}
