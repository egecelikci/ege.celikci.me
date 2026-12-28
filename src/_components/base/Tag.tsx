export interface TagProps {
  content: string;
  href?: string;
  classes?: string;
}

export default function Tag({ content, href, classes }: TagProps) {
  const className = classes ? `tag ${classes}` : "tag";
  const body = (
    <>
      <span class="tag__hash" data-pagefind-ignore>
        #
      </span>
      <span>{content}</span>
    </>
  );

  return href ? (
    <a href={href} class={className}>
      {body}
    </a>
  ) : (
    <span class={className}>{body}</span>
  );
}
