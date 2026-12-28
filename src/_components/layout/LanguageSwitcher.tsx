export interface LanguageSwitcherProps {
  alternates?: Lume.Data["alternates"];
  lang?: string;
}

export default function LanguageSwitcher({
  alternates,
  lang,
}: LanguageSwitcherProps) {
  if (!alternates || alternates.length <= 1) return null;

  return (
    <nav class="language-switcher" aria-label="Language Selector">
      {alternates.map((alt, index) => {
        const isCurrent = alt.lang === lang;
        return (
          <>
            {index > 0 && (
              <span class="language-switcher__sep" aria-hidden="true">
                /
              </span>
            )}
            <a
              href={alt.url}
              class={
                isCurrent
                  ? "language-switcher__link language-switcher__link--current"
                  : "language-switcher__link"
              }
              aria-current={isCurrent ? "page" : undefined}
            >
              {alt.lang}
            </a>
          </>
        );
      })}
    </nav>
  );
}
