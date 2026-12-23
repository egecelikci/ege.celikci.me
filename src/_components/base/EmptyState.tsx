import Icon from "./Icon.tsx";

export interface EmptyStateProps {
  icon?: string;
  title?: string;
  description?: string;
  size?: "md" | "sm";
  classes?: string;
}

export default function EmptyState({
  icon,
  title = "no results",
  description,
  size = "md",
  classes,
}: EmptyStateProps) {
  const className = ["empty-state", size === "sm" && "empty-state--sm", classes]
    .filter(Boolean)
    .join(" ");

  return (
    <div class={className}>
      {icon && (
        <span class="empty-state__icon">
          <Icon name={icon} classes="w-5 h-5" />
        </span>
      )}
      <span class="empty-state__title">{title}</span>
      {description && <p class="empty-state__desc">{description}</p>}
    </div>
  );
}
