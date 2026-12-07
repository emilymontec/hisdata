import { SVGProps } from 'react';

/**
 * Set mínimo de iconos en línea (sin dependencias externas), estilo "outline"
 * 24x24 a 1.75px de trazo, coherente con el sistema visual de HISDATA.
 */
export type IconName =
  | 'home'
  | 'users'
  | 'calendar'
  | 'file-text'
  | 'stethoscope'
  | 'heart-pulse'
  | 'bed'
  | 'clipboard'
  | 'flask'
  | 'scan'
  | 'pill'
  | 'capsule'
  | 'package'
  | 'badge-check'
  | 'bell'
  | 'shield'
  | 'chevron-down'
  | 'chevron-right'
  | 'search'
  | 'log-out'
  | 'menu'
  | 'x'
  | 'plus'
  | 'filter'
  | 'info'
  | 'alert-triangle'
  | 'alert-circle'
  | 'check-circle'
  | 'inbox'
  | 'clock'
  | 'map-pin'
  | 'mail'
  | 'phone'
  | 'activity'
  | 'layers';

const paths: Record<IconName, JSX.Element> = {
  home: (
    <path d="M3 10.5 12 3l9 7.5M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.25" />
      <path d="M2.5 20c.6-3.3 3.1-5.25 6.5-5.25S15.4 16.7 16 20" />
      <path d="M16.5 5.6a3.25 3.25 0 0 1 0 6.3" />
      <path d="M18.5 14.3c2.2.6 3.6 2.3 4 5.7" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.2" />
      <path d="M3.5 9.75h17M8 3v3.5M16 3v3.5" />
    </>
  ),
  'file-text': (
    <>
      <path d="M6.5 3.5h7.3L18 7.8v12.7a1 1 0 0 1-1 1H6.5a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" />
      <path d="M13.5 3.5V8H18M8.3 12.2h7.1M8.3 15.6h7.1M8.3 8.8h2.6" />
    </>
  ),
  stethoscope: (
    <>
      <path d="M6 3.5v6.25a4.25 4.25 0 0 0 8.5 0V3.5" />
      <path d="M6 3.5H4.3M14.5 3.5h1.7" />
      <path d="M10.25 14.1v2.15a5.15 5.15 0 0 0 10.3 0v-1.4" />
      <circle cx="20.55" cy="12.9" r="1.65" />
    </>
  ),
  'heart-pulse': (
    <>
      <path d="M12.5 20.2 5.9 14a4.9 4.9 0 0 1 7-6.9l.1.1.1-.1a4.9 4.9 0 0 1 7.3 6.5" />
      <path d="M3.5 13h3.2l1.6-3 2 5 1.6-3.2h2.3" />
    </>
  ),
  bed: (
    <>
      <path d="M2.5 19v-8.4a1.5 1.5 0 0 1 1.5-1.5h16a1.5 1.5 0 0 1 1.5 1.5V19M2.5 16.3h19M2.5 19v1.3M21.5 19v1.3" />
      <path d="M6 9.1V6.6a1 1 0 0 1 1-1h3.2a1 1 0 0 1 1 1V9.1" />
      <circle cx="6.9" cy="7.1" r="0.9" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4.3" width="14" height="17" rx="2" />
      <rect x="8.5" y="2.6" width="7" height="3.4" rx="1.1" />
      <path d="M8.4 11h7.2M8.4 14.6h7.2M8.4 18.2h4.6" />
    </>
  ),
  flask: (
    <>
      <path d="M9.5 3.5h5M10 3.5v5.9L5.4 17.7a1.7 1.7 0 0 0 1.5 2.5h10.2a1.7 1.7 0 0 0 1.5-2.5L14 9.4V3.5" />
      <path d="M7.7 14.5h8.6" />
    </>
  ),
  scan: (
    <>
      <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" />
      <circle cx="12" cy="12" r="3.4" />
    </>
  ),
  pill: (
    <>
      <rect x="3.3" y="9.3" width="17.4" height="7.4" rx="3.7" transform="rotate(-35 12 12)" />
      <path d="m10.1 7 3.8 10" />
    </>
  ),
  capsule: (
    <>
      <path d="M6.2 17.8a5 5 0 0 1 0-7.1l4.5-4.5a5 5 0 0 1 7.1 7.1l-4.5 4.5a5 5 0 0 1-7.1 0Z" />
      <path d="m9.3 9.3 5.4 5.4" />
    </>
  ),
  package: (
    <>
      <path d="m3.5 7.3 8.5-4 8.5 4-8.5 4-8.5-4Z" />
      <path d="M3.5 7.3v9.3L12 20.6l8.5-4V7.3M12 11.3v9.3" />
    </>
  ),
  'badge-check': (
    <>
      <path d="m12 2.8 2.3 1.5 2.7-.3 1 2.5 2.3 1.5-.6 2.7.6 2.7-2.3 1.5-1 2.5-2.7-.3L12 21.2l-2.3-1.5-2.7.3-1-2.5-2.3-1.5.6-2.7-.6-2.7 2.3-1.5 1-2.5 2.7.3Z" />
      <path d="m8.8 12.3 2 2 4.2-4.3" />
    </>
  ),
  bell: (
    <>
      <path d="M6 9a6 6 0 1 1 12 0c0 4.2 1.4 5.8 2 6.4H4c.6-.6 2-2.2 2-6.4Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </>
  ),
  shield: (
    <path d="M12 3.3 19.5 6v6.1c0 4.6-3 7.9-7.5 9-4.5-1.1-7.5-4.4-7.5-9V6L12 3.3Z" />
  ),
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  'chevron-right': <path d="m9 6 6 6-6 6" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
  'log-out': (
    <>
      <path d="M15 4.5h3A1.5 1.5 0 0 1 19.5 6v12A1.5 1.5 0 0 1 17.5 19.5h-3" />
      <path d="M10.5 16.5 5 12l5.5-4.5M5 12h12" />
    </>
  ),
  menu: <path d="M4 6.5h16M4 12h16M4 17.5h16" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  filter: <path d="M3.5 5.5h17l-6.6 7.7v5.6l-3.8 1.7v-7.3L3.5 5.5Z" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.3M12 7.8v.1" />
    </>
  ),
  'alert-triangle': (
    <>
      <path d="M10.7 3.9 2.3 18.5A1.5 1.5 0 0 0 3.6 20.8h16.8a1.5 1.5 0 0 0 1.3-2.3L13.3 3.9a1.5 1.5 0 0 0-2.6 0Z" />
      <path d="M12 9.5v4.3M12 16.9v.1" />
    </>
  ),
  'alert-circle': (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v5.3M12 16v.1" />
    </>
  ),
  'check-circle': (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8.2 12.3 2.5 2.5 5-5.4" />
    </>
  ),
  inbox: (
    <>
      <path d="M3.3 12.8h4.9l1.6 2.6h4.4l1.6-2.6h4.9" />
      <path d="M5.7 6.2h12.6l2 6.6v6.1a1.4 1.4 0 0 1-1.4 1.4H5.1a1.4 1.4 0 0 1-1.4-1.4v-6.1Z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.3V12l3.2 2" />
    </>
  ),
  'map-pin': (
    <>
      <path d="M12 21.2s7-6.3 7-11.7a7 7 0 0 0-14 0c0 5.4 7 11.7 7 11.7Z" />
      <circle cx="12" cy="9.5" r="2.4" />
    </>
  ),
  mail: (
    <>
      <rect x="3.3" y="5.3" width="17.4" height="13.4" rx="1.8" />
      <path d="m4 6.5 8 6.5 8-6.5" />
    </>
  ),
  phone: (
    <path d="M6.6 3.8h2.9l1.3 4-2 1.5a11.5 11.5 0 0 0 5.9 5.9l1.5-2 4 1.3v2.9a1.6 1.6 0 0 1-1.7 1.6A16.6 16.6 0 0 1 5 5.5a1.6 1.6 0 0 1 1.6-1.7Z" />
  ),
  activity: <path d="M3 12h4l2.2-7 4.4 14 2.2-7H21" />,
  layers: (
    <>
      <path d="m12 3 8.5 4.4L12 11.8 3.5 7.4 12 3Z" />
      <path d="m3.5 12 8.5 4.4 8.5-4.4M3.5 16.6 12 21l8.5-4.4" />
    </>
  ),
};

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 18, strokeWidth = 1.75, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
