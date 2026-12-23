import author from "../../_data/author.ts";

export default function SocialLinks() {
  const relMeLinks = author.links.filter((link) => link.relMe);

  return (
    <div class="hidden">
      {relMeLinks.map((link) => (
        <a href={link.url} class="u-url p-name" rel="me">
          {link.name}
        </a>
      ))}
    </div>
  );
}
