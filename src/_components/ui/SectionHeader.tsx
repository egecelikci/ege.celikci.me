export interface SectionHeaderProps {
  title: string | number;
  variant?: "large" | "label";
  level?: 2 | 3 | 4;
  id?: string;
  rightContent?: string | JSX.Children;
  classes?: string;
}

export default function SectionHeader({
  title,
  variant = "label",
  level = 2,
  id,
  rightContent,
  classes,
}: SectionHeaderProps) {
  const isLarge = variant === "large";
  const Heading = `h${level}` as const;
  const titleClass = isLarge
    ? "section-header__title--large"
    : "section-header__title--label";
  const rightNode =
    typeof rightContent === "string"
      ? { __html: rightContent }
      : (rightContent ?? null);

  return (
    <div
      class={classes ? `section-header ${classes}` : "section-header"}
      data-pagefind-ignore
    >
      <Heading class={titleClass} id={id}>
        {title}
      </Heading>
      {rightNode && <div class="section-header__right">{rightNode}</div>}
    </div>
  );
}
