import Feeds from "../_components/features/Feeds.tsx";
import feedConfigs from "../_data/feeds.ts";

export const title = "feeds";
export const description = "a curated map of Atom and JSON feeds";
export const prose = false;
export const tags = ["meta", "feeds"];
export const label = "Atom & JSON feeds";
export const searchable = false;

export default function FeedsPage({ search }: Lume.Data) {
  const mainConfig = feedConfigs.find((f) => f.id === "main");
  const primary_feeds = mainConfig
    ? mainConfig.output.map((file) => ({
        title: file.endsWith(".atom") ? "Atom Feed" : "JSON Feed",
        url: file,
      }))
    : [];

  const filtered_feeds = feedConfigs
    .filter((f) => f.id !== "main")
    .map((config) => {
      const targetPage = search.page<Lume.GlobalData>(`url=/${config.id}/`);
      return {
        title: targetPage?.title || config.title,
        desc: targetPage?.description || config.description,
        feeds: config.output.map((file) => ({
          title: file.endsWith(".atom") ? "Atom" : "JSON",
          url: file,
        })),
      };
    });

  return (
    <Feeds
      primary_feeds={primary_feeds}
      primary_label={mainConfig?.title}
      primary_desc={mainConfig?.description}
      filtered_feeds={filtered_feeds}
      search={search}
    />
  );
}
