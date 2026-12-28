import type { PostImage } from "../../../plugins/preprocessors/media.ts";
import Media from "./Media.tsx";

export interface NoteProps {
  images?: PostImage[];
  children?: JSX.Children;
}

export default function Note({ images, children }: NoteProps) {
  const hasImages = Boolean(images && images.length > 0);

  return (
    <article class="h-entry note">
      {hasImages && images && (
        <Media
          images={images}
          limit={null}
          aspect={images.length === 1 ? "auto" : undefined}
          eager={images.length === 1}
        />
      )}

      <div class="note__body">
        <div class="e-content markdown">{children}</div>
      </div>
    </article>
  );
}
