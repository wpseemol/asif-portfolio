import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function base(props: IconProps) {
  return {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    ...props,
  };
}

/** Digital Marketing — campaign / reach */
export function IconMarketing(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 10v4a2 2 0 0 0 2 2h2l4 3V5L8 8H6a2 2 0 0 0-2 2Z" />
      <path d="M15 9.5a3.5 3.5 0 0 1 0 5" />
      <path d="M16.5 7a6 6 0 0 1 0 10" />
    </svg>
  );
}

/** Graphic Design — pen tool / artboard */
export function IconGraphic(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 20h4l10-10-4-4L4 16v4Z" />
      <path d="M14 6l4 4" />
      <path d="M12 20h8" />
    </svg>
  );
}

/** Video Production — frame + play */
export function IconVideo(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="6" width="14" height="12" rx="1.5" />
      <path d="M17 10.5 21 8v8l-4-2.5" />
      <path d="M9 10.2v3.6L12.2 12Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** UI/UX — layout / screens */
export function IconUiUx(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M3 8h18" />
      <path d="M8 20h8" />
      <path d="M12 16v4" />
    </svg>
  );
}

/** Branding — mark / identity */
export function IconBranding(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 3 14.5 8.5 20.5 9.3 16 13.4 17.2 19.3 12 16.4 6.8 19.3 8 13.4 3.5 9.3 9.5 8.5 12 3Z" />
    </svg>
  );
}

export const SERVICE_ICON_MAP = {
  "digital-marketing": IconMarketing,
  "graphic-design": IconGraphic,
  "video-production": IconVideo,
  "ui-ux-design": IconUiUx,
  branding: IconBranding,
} as const;
