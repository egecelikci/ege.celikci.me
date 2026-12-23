import { lumeHelper } from "../../../lib/lume-helpers.ts";
import Icon from "./Icon.tsx";

export type CalloutVariant = "info" | "warning" | "danger" | "action";

const VARIANT_ICONS: Record<CalloutVariant, string> = {
  info: "info",
  warning: "triangle-alert",
  danger: "octagon-x",
  action: "sparkles",
};

export interface CalloutProps {
  content: string;
  variant?: CalloutVariant;
  icon?: string;
  classes?: string;
}

export default async function Callout({
  content,
  variant = "info",
  icon,
  classes,
}: CalloutProps) {
  const className = classes
    ? `callout callout--${variant} ${classes}`
    : `callout callout--${variant}`;
  const html = await lumeHelper("mdRemark")(content);

  return (
    <div class={className}>
      <span class="callout__icon">
        <Icon
          name={icon ?? VARIANT_ICONS[variant] ?? "info"}
          classes="w-4 h-4"
        />
      </span>
      <div
        class="callout__content"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
