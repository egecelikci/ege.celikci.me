export interface RailItem {
  target: string | null;
  text: string;
  variant?: "primary" | "sub" | "";
  year?: string;
  dataLabel?: string;
  ariaLabel?: string;
}

export interface RailProps {
  label?: string;
  items?: RailItem[];
}

export default function Rail({
  label = "jump to section",
  items = [],
}: RailProps) {
  return (
    <nav class="rail" aria-label={label}>
      <ul class="rail__list">
        {items.map((item) => (
          <li class="rail__item">
            {item.target ? (
              <a
                href={`#${item.target}`}
                class={
                  item.variant
                    ? `rail__link rail__link--${item.variant}`
                    : "rail__link"
                }
                data-target={item.target}
                data-year={item.year}
                data-label={item.dataLabel}
                aria-label={item.ariaLabel}
              >
                {item.text}
              </a>
            ) : (
              <span class="rail__link rail__link--empty" aria-hidden="true">
                {item.text}
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
