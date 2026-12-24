import { component$, Slot, type PropsOf } from "@builder.io/qwik";

export type IconProps = PropsOf<"svg">;

const Svg = component$<IconProps>((props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    {...props}
  >
    <Slot />
  </svg>
));

export const IconHomeOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="m3 11 9-8 9 8" />
    <path d="M5 10v10h14V10" />
    <path d="M9 20v-6h6v6" />
  </Svg>
));

export const IconBookOpenOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M12 6c-2-2-5-2-9-1v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1Z" />
    <path d="M12 6v14" />
  </Svg>
));

export const IconArchiveOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <rect x="3" y="4" width="18" height="5" rx="1" />
    <path d="M5 9v10h14V9M10 13h4" />
  </Svg>
));

export const IconMessagesOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />
    <path d="M8 9h8M8 13h5" />
  </Svg>
));

export const IconListMusicOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M8 5h13M8 11h8M8 17h4M3 5h.01M3 11h.01M3 17h.01" />
    <path d="M18 16V5l3 2" />
    <circle cx="16" cy="17" r="3" />
  </Svg>
));

export const IconBarsOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Svg>
));

export const IconCloseOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Svg>
));

export const IconGithubSolid = component$<IconProps>((props) => (
  <Svg {...props} fill="currentColor" stroke="none">
    <path d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.68 1.25 3.33.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12v3.15c0 .3.21.66.8.55A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
  </Svg>
));

export const IconPaletteOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M12 3a9 9 0 0 0 0 18h1.5a2 2 0 0 0 0-4H12a1.5 1.5 0 0 1 0-3h4a5 5 0 0 0 5-5c0-3.5-4-6-9-6Z" />
    <circle cx="7.5" cy="10" r=".8" fill="currentColor" stroke="none" />
    <circle cx="10" cy="6.8" r=".8" fill="currentColor" stroke="none" />
    <circle cx="14.5" cy="6.8" r=".8" fill="currentColor" stroke="none" />
  </Svg>
));

export const IconCheckOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="m5 12 4 4L19 6" />
  </Svg>
));

export const IconSunOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41" />
  </Svg>
));

export const IconMoonOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />
  </Svg>
));

export const IconArrowRightOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M4 12h16M14 6l6 6-6 6" />
  </Svg>
));

export const IconArrowLeftOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M20 12H4M10 6l-6 6 6 6" />
  </Svg>
));

export const IconCalendarMonthOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M8 3v4M16 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
  </Svg>
));

export const IconClockOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Svg>
));

export const IconListOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01" />
  </Svg>
));

export const IconPenNibOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="m4 20 4.5-1 10-10a2.83 2.83 0 0 0-4-4l-10 10L4 20Z" />
    <path d="m13.5 6.5 4 4M4.5 15l4.5 4" />
  </Svg>
));

export const IconTagOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M20 13 13 20 3 10V3h7l10 10Z" />
    <circle cx="7.5" cy="7.5" r="1" />
  </Svg>
));

export const IconCodeOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="m8 9-3 3 3 3M16 9l3 3-3 3M14 5l-4 14" />
  </Svg>
));

export const IconSearchOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m16 16 5 5" />
  </Svg>
));

export const IconMapPinOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="2.5" />
  </Svg>
));

export const IconPlaySolid = component$<IconProps>((props) => (
  <Svg {...props} fill="currentColor" stroke="none">
    <path d="M8 5.5v13l10-6.5-10-6.5Z" />
  </Svg>
));

export const IconPauseSolid = component$<IconProps>((props) => (
  <Svg {...props} fill="currentColor" stroke="none">
    <rect x="6" y="5" width="4" height="14" rx="1" />
    <rect x="14" y="5" width="4" height="14" rx="1" />
  </Svg>
));

export const IconPreviousOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M6 5v14M18 6l-9 6 9 6V6Z" />
  </Svg>
));

export const IconNextOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M18 5v14M6 6l9 6-9 6V6Z" />
  </Svg>
));

export const IconVolumeOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M11 5 6 9H3v6h3l5 4V5ZM15 9a4 4 0 0 1 0 6M17.5 6.5a8 8 0 0 1 0 11" />
  </Svg>
));

export const IconRefreshOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M20 7v5h-5M4 17v-5h5" />
    <path d="M6.1 8a7 7 0 0 1 11.4-1L20 12M4 12l2.5 5a7 7 0 0 0 11.4-1" />
  </Svg>
));

export const IconExternalLinkOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M14 4h6v6M20 4l-9 9" />
    <path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
  </Svg>
));

export const IconMusicOutline = component$<IconProps>((props) => (
  <Svg {...props}>
    <path d="M9 18V5l11-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="17" cy="16" r="3" />
  </Svg>
));
