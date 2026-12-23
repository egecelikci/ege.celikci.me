export const title = "search";
export const description = "search every post, note, and event on the site";
export const searchable = false;
export const noindex = true;
export const prose = false;
export const search_bar = {
  id: "site",
  placeholder: "search the site…",
};
export const navigation = {
  parent: "/",
  title: "search",
};

export default function SearchPage() {
  return (
    <noscript>
      <p>Search runs in the browser and needs JavaScript.</p>
    </noscript>
  );
}
