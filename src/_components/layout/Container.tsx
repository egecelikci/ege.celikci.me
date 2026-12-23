export interface ContainerProps {
  width?: string;
  classes?: string;
  children?: JSX.Children;
}

export default function Container({
  width = "narrow",
  classes,
  children,
}: ContainerProps) {
  const widthClass = width === "narrow" ? "container--narrow" : width;
  const className = classes
    ? `container ${widthClass} ${classes}`
    : `container ${widthClass}`;

  return <div class={className}>{children}</div>;
}
