import type { ReactNode } from "react";

type ContainerProps = {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "header" | "footer";
};

/**
 * Site-wide layout shell — Bootstrap-like 1280px container, centered.
 * Use this for every section so widths stay consistent.
 */
export default function Container({
  children,
  className = "",
  as: Tag = "div",
}: ContainerProps) {
  return (
    <Tag className={["site-container", className].filter(Boolean).join(" ")}>
      {children}
    </Tag>
  );
}
