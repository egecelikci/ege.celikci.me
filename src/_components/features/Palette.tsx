import type motifData from "../../_data/motif.ts";
import Icon from "../base/Icon.tsx";
import SectionHeader from "../ui/SectionHeader.tsx";

export interface PaletteProps {
  schemes: typeof motifData.schemes;
}

export default function Palette({ schemes }: PaletteProps) {
  return (
    <>
      {schemes.map((panel) => (
        <details
          id={panel.scheme}
          class="palette-scheme"
          style={`${panel.vars}; background: var(--color-surface); color: var(--color-text)`}
        >
          <summary class="palette-scheme__title">
            <Icon
              name="chevron-down"
              catalog="lucide"
              classes="palette-scheme__chevron"
            />
            <h3>{panel.scheme}</h3>
            <span class="palette-scheme__preview" aria-hidden="true">
              {panel.preview.map((token) => (
                <span
                  class="palette-scheme__dot"
                  style={`background:${token.value}`}
                />
              ))}
            </span>
            <span class="palette-scheme__count">{panel.count} tokens</span>
          </summary>

          <ul class="palette">
            {panel.rows.map((section) => (
              <>
                {section.role && (
                  <li class="palette__group">
                    <SectionHeader title={section.group} level={4} />
                    <span class="palette__group-role">{section.role}</span>
                  </li>
                )}
                {section.tokens.map((row) => (
                  <li
                    class="palette__row"
                    style={`background: ${row.value}; color: ${row.text}`}
                  >
                    <span class="palette__token">{row.token}</span>
                    {row.role && <span class="palette__desc">{row.role}</span>}
                    <span class="palette__value">{row.value}</span>
                  </li>
                ))}
              </>
            ))}
          </ul>

          <SectionHeader
            title={panel.terminal.group}
            level={4}
            classes="palette-scheme__group"
          />
          <span class="palette-scheme__group-role">{panel.terminal.role}</span>
          <ul class="palette-terminal">
            {panel.terminal.tokens.map((row) => (
              <li
                class="palette-terminal__slot"
                style={`background: ${row.value}; color: ${row.text}`}
                title={row.token}
              >
                <span class="palette-terminal__value">{row.value}</span>
                <span class="sr-only">{row.token}</span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </>
  );
}
