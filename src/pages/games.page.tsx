import EmptyState from "../_components/base/EmptyState.tsx";
import Game from "../_components/ui/Game.tsx";
import Rail, { type RailItem } from "../_components/ui/Rail.tsx";
import type { GamesStore } from "../types/index.ts";

export const title = "games";
export const description = "la biblioteca de juegos de la familia";
export const searchable = false;
export const prose = false;
export const search_bar = {
  placeholder: "filter games…",
  mode: "filter" as const,
};
export const links = [
  {
    label: "Steam",
    relation: "synced from",
    url: "https://store.steampowered.com",
  },
];
export const navigation = {
  parent: "/",
  title: "games",
};
export const crumbSuffix =
  '<span class="breadcrumb__letter" id="game-current-letter" aria-hidden="true"><span class="breadcrumb__drum"><span class="breadcrumb__letter-face">A</span><span class="breadcrumb__letter-face">A</span></span></span>';

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function GamesPage({
  games,
}: Lume.Data & { games?: GamesStore }) {
  const gameList = games?.games ?? [];
  if (gameList.length === 0) {
    return (
      <EmptyState
        icon="gamepad-2"
        title="no games synced yet"
        description="run the steam fetcher to populate the library"
      />
    );
  }

  const rest = gameList.filter((g) => !/^[A-Za-z]/.test(g.name || ""));
  const railItems: RailItem[] = LETTERS.map((letter) =>
    gameList.some((g) => (g.name[0] || "").toUpperCase() === letter)
      ? {
          target: letter,
          text: letter,
          dataLabel: letter,
          ariaLabel: `games starting with ${letter}`,
        }
      : { target: null, text: letter },
  );

  if (rest.length > 0) {
    railItems.push({
      target: "other",
      text: "#",
      dataLabel: "#",
      ariaLabel: "games starting with other characters",
    });
  }

  return (
    <>
      <Rail label="jump to letter" items={railItems} />

      <div class="game-list">
        {LETTERS.map((letter) => {
          const group = gameList.filter(
            (g) => (g.name[0] || "").toUpperCase() === letter,
          );
          if (group.length === 0) return null;

          return (
            <section
              class="game-group"
              id={letter}
              aria-label={`games starting with ${letter}`}
              tabindex={-1}
            >
              <span class="game-group__ghost" aria-hidden="true">
                {letter}
              </span>
              <h2 class="game-group__title">{letter}</h2>
              <div class="game-group__rows">
                {group.map((game) => (
                  <Game game={game} />
                ))}
              </div>
            </section>
          );
        })}

        {rest.length > 0 && (
          <section
            class="game-group"
            id="other"
            aria-label="games starting with other characters"
            tabindex={-1}
          >
            <span class="game-group__ghost" aria-hidden="true">
              #
            </span>
            <h2 class="game-group__title">#</h2>
            <div class="game-group__rows">
              {rest.map((game) => (
                <Game game={game} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
