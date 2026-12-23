import { filters } from "../../../_config/filters.ts";

export interface SourceLinkProps {
  path?: string;
  text?: string;
  title?: string;
}

export default function SourceLink({ path, text, title }: SourceLinkProps) {
  if (!path) return null;

  // Page-relative sourcePaths start with `/` and live under `src/`.
  const finalPath = path.startsWith("/") ? `src${path}` : path;

  return (
    <a
      href={filters.resolveSourceUrl(finalPath)}
      class="source-link"
      title={title}
    >
      {text || finalPath}
    </a>
  );
}
