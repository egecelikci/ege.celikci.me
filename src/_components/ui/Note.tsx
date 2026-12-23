import type { PostImage } from "../../../plugins/preprocessors/media.ts";
import { lumeHelper } from "../../../lib/lume-helpers.ts";
import author from "../../_data/author.ts";
import site from "../../_data/site.ts";
import Media from "./Media.tsx";

export interface NoteData {
  url?: string;
  date?: Date | string;
  title?: string;
  tags?: string[];
  images?: PostImage[];
  content?: string;
}

export interface NoteProps {
  note: NoteData;
  comp: Lume.Data["comp"];
}

export default async function Note({ note, comp }: NoteProps) {
  const hasImages = Boolean(note.images && note.images.length > 0);
  const vtoContext = { ...note, author, site, comp };
  const bodyHtml = note.content
    ? await lumeHelper("vto")(note.content, vtoContext)
    : "";

  return (
    <article class="h-entry note">
      {hasImages && note.images && (
        <Media
          images={note.images}
          limit={null}
          aspect={note.images.length === 1 ? "auto" : undefined}
          eager={note.images.length === 1}
        />
      )}

      <div class="note__body">
        <div
          class="e-content markdown"
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
        />
      </div>
    </article>
  );
}
