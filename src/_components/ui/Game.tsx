import type { SteamGameEntry } from "../../types/index.ts";

export interface GameProps {
  game: SteamGameEntry;
}

export default function Game({ game }: GameProps) {
  return (
    <a
      href={`https://store.steampowered.com/app/${game.appid}/`}
      target="_blank"
      rel="noopener noreferrer"
      class="game-item"
      data-search-item
      data-search-data={game.name}
    >
      <span class="game-item__title">{game.name}</span>
    </a>
  );
}
