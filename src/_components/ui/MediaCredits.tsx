export interface MediaCredit {
  role: string;
  name?: string;
  url?: string;
}

export interface MediaCreditsProps {
  credits?: MediaCredit[];
}

/** Semantic definition-list attribution shared by event posters and video embeds. */
export default function MediaCredits({ credits }: MediaCreditsProps) {
  const items = (credits ?? []).filter(
    (c): c is MediaCredit & { name: string } => Boolean(c.name),
  );
  if (items.length === 0) return null;

  return (
    <dl class="media-credits">
      {items.map((credit) => (
        <div class="media-credits__row">
          <dt class="media-credits__label">{credit.role.toLowerCase()}</dt>
          <dd class="media-credits__name">
            {credit.url ? (
              <a
                href={credit.url}
                target="_blank"
                rel="noopener noreferrer"
                class="media-credits__link"
              >
                {credit.name}
              </a>
            ) : (
              credit.name
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
