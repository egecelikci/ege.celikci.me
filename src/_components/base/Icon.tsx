import build from "../../_data/build.ts";
import { lumeHelper } from "../../../lib/lume-helpers.ts";

const STROKE_CATALOGS = new Set(["lucide", "solar"]);

export interface IconProps {
  name: string;
  catalog?: string;
  size?: number;
  classes?: string;
}

export default function Icon({
  name,
  catalog = "lucide",
  size,
  classes,
}: IconProps) {
  const modeClass = STROKE_CATALOGS.has(catalog)
    ? "icon--stroke"
    : "icon--fill";
  const className = classes
    ? `icon ${modeClass} ${classes}`
    : `icon ${modeClass}`;
  const spriteHref = lumeHelper("spriteIcon")(name, catalog);
  const [spritePath, symbolId] = spriteHref.split("#");
  const href = symbolId
    ? `${spritePath}?v=${build.id}#${symbolId}`
    : spriteHref;

  return (
    <svg
      class={className}
      width={size}
      height={size}
      style={size ? `--icon-size: ${size / 16}rem` : undefined}
      data-catalog={catalog}
      aria-hidden="true"
    >
      <use href={href} />
    </svg>
  );
}
