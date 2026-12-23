import build from "../../_data/build.ts";
import { lumeHelper } from "../../../lib/lume-helpers.ts";

const STROKE_CATALOGS = new Set(["lucide", "solar"]);

export interface IconProps {
  name: string;
  catalog?: string;
  classes?: string;
}

export default function Icon({ name, catalog = "lucide", classes }: IconProps) {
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
    <svg class={className} data-catalog={catalog} aria-hidden="true">
      <use href={href} />
    </svg>
  );
}
