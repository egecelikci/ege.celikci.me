import MinifluxItem, {
  type MinifluxEntry,
} from "../_components/ui/MinifluxItem.tsx";

export const title = "Miniflux Rules";
export const description =
  "rules for filtering, rewriting and scraping content";
export const tags = ["feeds", "software", "setup"];
export const label = "feed rules";
export const prose = false;

export default function MinifluxPage({
  miniflux,
}: Lume.Data & { miniflux: MinifluxEntry[] }) {
  return (
    <>
      <p>
        custom <a href="https://miniflux.app/docs/rules.html">Miniflux rules</a>{" "}
        I made and use everyday for filtering, rewriting and scraping the
        content of the websites. these include{" "}
        <a href="https://miniflux.app/docs/rules.html#scraper-rules">
          Scraper Rules
        </a>{" "}
        to fetch full text content from partial feeds, effectively bypassing
        truncated articles. I use{" "}
        <a href="https://miniflux.app/docs/rules.html#rewrite-rules">
          Content Rewrite Rules
        </a>{" "}
        to strip away intrusive elements like ads, social media buttons,
        breadcrumbs etc. creating a distraction free “content only reader mode”
        for every site I follow.
      </p>

      <div class="miniflux-index">
        {miniflux.map((item, index) => (
          <MinifluxItem index={index} item={item} />
        ))}
      </div>
    </>
  );
}
