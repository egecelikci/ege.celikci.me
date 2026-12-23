import Icon from "../base/Icon.tsx";

export interface ListingFooterProps {
  leftText?: string;
  text?: string;
  compact?: boolean;
}

export default function ListingFooter({
  leftText = "",
  text = "details",
  compact,
}: ListingFooterProps) {
  return (
    <footer
      class={
        compact ? "listing-footer listing-footer--compact" : "listing-footer"
      }
    >
      <div class="listing-footer__label typography-sublabel">{leftText}</div>
      <div class="listing-footer__action reveal-slide-right">
        <span class="typography-sublabel">{text}</span>
        <Icon name="arrow-right" classes="w-3 h-3" />
      </div>
    </footer>
  );
}
