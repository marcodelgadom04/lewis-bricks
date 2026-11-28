// Lewis Bricks · iconos (generado desde el prototipo)
// Cuadrícula 24 · trazo 1.75 @24, 1.6 @20, 2.0 @28 · extremos y uniones redondos
// Requiere react-native-svg.
import * as React from "react";
import Svg, { Circle, Path, Rect, Ellipse } from "react-native-svg";

export type IconSize = 20 | 24 | 28;
export type IconProps = { size?: IconSize; color?: string; accessibilityLabel?: string };
const STROKE: Record<IconSize, number> = { 20: 1.6, 24: 1.75, 28: 2 };

function Base({ size = 24, color = "currentColor", accessibilityLabel, children }: IconProps & { children: React.ReactNode }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={STROKE[size]} strokeLinecap="round" strokeLinejoin="round"
      {...(accessibilityLabel ? { accessible: true, accessibilityLabel, role: "img" as const } : {})}>
      {children}
    </Svg>
  );
}

export const IconSearch = (p: IconProps) => (
  <Base {...p}><Circle cx="10.5" cy="10.5" r="6.5" /><Path d="M15.5 15.5 20 20" /><Path d="M10.5 7.5v1.2M10.5 12.3v1.2M7.5 10.5h1.2M12.3 10.5h1.2" strokeWidth="1.3" /></Base>
);
export const IconCamera = (p: IconProps) => (
  <Base {...p}><Path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" /><Circle cx="12" cy="12.8" r="3.4" /><Path d="M12 8.2v1.1M12 16.3v1.1" strokeWidth="1.3" /></Base>
);
export const IconSet = (p: IconProps) => (
  <Base {...p}><Path d="M4 8.5 12 4.5l8 4v8l-8 4-8-4z" /><Path d="M4 8.5l8 4 8-4M12 12.5v8" /><Path d="M8 6.5l8 4" /></Base>
);
export const IconFig = (p: IconProps) => (
  <Base {...p}><Rect x="9" y="3" width="6" height="5" rx="1.6" /><Path d="M8 10h8l1.2 5H6.8z" /><Path d="M8.2 15v6M15.8 15v6M12 15v6" /></Base>
);
export const IconPart = (p: IconProps) => (
  <Base {...p}><Rect x="3.5" y="10" width="17" height="8" rx="1.5" /><Rect x="6" y="6.5" width="4.5" height="3.5" rx="1" /><Rect x="13.5" y="6.5" width="4.5" height="3.5" rx="1" /></Base>
);
export const IconCollection = (p: IconProps) => (
  <Base {...p}><Rect x="4" y="4" width="16" height="16" rx="2" /><Path d="M4 12h16M12 4v16" /><Circle cx="8" cy="8" r=".9" fill={p.color ?? "currentColor"} /><Circle cx="16" cy="16" r=".9" fill={p.color ?? "currentColor"} /></Base>
);
export const IconGrid = (p: IconProps) => (
  <Base {...p}><Rect x="4" y="4" width="6.5" height="6.5" rx="1.4" /><Rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" /><Rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" /><Rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" /></Base>
);
export const IconList = (p: IconProps) => (
  <Base {...p}><Rect x="4" y="5" width="4" height="4" rx="1" /><Rect x="4" y="15" width="4" height="4" rx="1" /><Path d="M11 6h9M11 8.5h6M11 16h9M11 18.5h6" /></Base>
);
export const IconCommunity = (p: IconProps) => (
  <Base {...p}><Circle cx="9" cy="8.5" r="3" /><Path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8" /><Circle cx="16.5" cy="9.5" r="2.3" /><Path d="M15.8 14.3c2.3-.2 4.2 1.3 4.7 3.9" /></Base>
);
export const IconFilters = (p: IconProps) => (
  <Base {...p}><Path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><Circle cx="15" cy="7" r="2" /><Circle cx="9" cy="17" r="2" /></Base>
);
export const IconPrivacy = (p: IconProps) => (
  <Base {...p}><Rect x="5" y="10.5" width="14" height="9.5" rx="2" /><Path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /><Circle cx="12" cy="15" r="1.3" /></Base>
);
export const IconClose = (p: IconProps) => (
  <Base {...p}><Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></Base>
);
export const IconBack = (p: IconProps) => (
  <Base {...p}><Path d="M14.5 5.5 8 12l6.5 6.5" /></Base>
);
export const IconChev = (p: IconProps) => (
  <Base {...p}><Path d="M9.5 6 15.5 12l-6 6" /></Base>
);
export const IconCheck = (p: IconProps) => (
  <Base {...p}><Path d="M5 12.5l4.5 4.5L19 7.5" /></Base>
);
export const IconPlus = (p: IconProps) => (
  <Base {...p}><Path d="M12 5v14M5 12h14" /></Base>
);
export const IconMinus = (p: IconProps) => (
  <Base {...p}><Path d="M5 12h14" /></Base>
);
export const IconAlert = (p: IconProps) => (
  <Base {...p}><Path d="M12 4 21 19.5H3z" /><Path d="M12 10v4.2" /><Circle cx="12" cy="17" r=".6" fill={p.color ?? "currentColor"} /></Base>
);
export const IconSort = (p: IconProps) => (
  <Base {...p}><Path d="M8 5v14M5 16l3 3 3-3M16 19V5M13 8l3-3 3 3" /></Base>
);
export const IconShare = (p: IconProps) => (
  <Base {...p}><Path d="M12 4v11M8 8l4-4 4 4" /><Path d="M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13" /></Base>
);
export const IconRetry = (p: IconProps) => (
  <Base {...p}><Path d="M5 12a7 7 0 1 0 2.1-5" /><Path d="M5 4.5V9h4.5" /></Base>
);
export const IconEyeoff = (p: IconProps) => (
  <Base {...p}><Path d="M4 4l16 16" /><Path d="M9.6 6A10 10 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.7M6.4 7.6A17 17 0 0 0 2.5 12S6 18.5 12 18.5a9.6 9.6 0 0 0 4-.9" /></Base>
);
export const IconEye = (p: IconProps) => (
  <Base {...p}><Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><Path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" /></Base>
);
export const IconGallery = (p: IconProps) => (
  <Base {...p}><Rect x={3.5} y={4.5} width={17} height={15} rx={2.5} /><Path d="M3.5 16l5-5 4 4 2.5-2.5 5.5 5.5" /><Circle cx={15.5} cy={9} r={1.5} /></Base>
);
export const IconFlash = (p: IconProps) => (
  <Base {...p}><Path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12z" /></Base>
);
export const IconNocam = (p: IconProps) => (
  <Base {...p}><Path d="M4 4l16 16" /><Path d="M9 5h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v8M18 19H5.5A1.5 1.5 0 0 1 4 17.5v-9A1.5 1.5 0 0 1 5.5 7" /><Path d="M10 10.2a3.4 3.4 0 0 0 4.8 4.8" /></Base>
);
export const IconGear = (p: IconProps) => (
  <Base {...p}><Circle cx="12" cy="12" r="3" /><Path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6" /><Circle cx="12" cy="12" r="6.3" /></Base>
);
export const IconBell = (p: IconProps) => (
  <Base {...p}><Path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" /><Path d="M10 20.5a2 2 0 0 0 4 0" /></Base>
);
export const IconMoon = (p: IconProps) => (
  <Base {...p}><Path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z" /></Base>
);
export const IconPalette = (p: IconProps) => (
  <Base {...p}><Path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.2-1.6-1.2-2.8 0-1 .8-1.5 1.8-1.5h2.1a4 4 0 0 0 4-4c0-3.9-3.8-7-8.5-7z" /><Circle cx="8" cy="11" r="1.1" fill={p.color ?? "currentColor"} /><Circle cx="11" cy="7.5" r="1.1" fill={p.color ?? "currentColor"} /><Circle cx="15.5" cy="8.5" r="1.1" fill={p.color ?? "currentColor"} /></Base>
);
export const IconUser = (p: IconProps) => (
  <Base {...p}><Circle cx="12" cy="8.5" r="3.8" /><Path d="M4.5 20c.8-3.8 3.8-6 7.5-6s6.7 2.2 7.5 6" /></Base>
);
export const IconPencil = (p: IconProps) => (
  <Base {...p}><Path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z" /><Path d="M13.5 7l3 3" /></Base>
);
export const IconDownload = (p: IconProps) => (
  <Base {...p}><Path d="M12 4v11M8 11l4 4 4-4" /><Path d="M5 19.5h14" /></Base>
);
export const IconLogout = (p: IconProps) => (
  <Base {...p}><Path d="M14 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H14" /><Path d="M10 12h10M16.5 8.5 20 12l-3.5 3.5" /></Base>
);
export const IconTrash = (p: IconProps) => (
  <Base {...p}><Path d="M5 7h14M10 7V4.5h4V7M6.5 7l.8 12.5h9.4L17.5 7" /></Base>
);
export const IconTag = (p: IconProps) => (
  <Base {...p}><Path d="M3.5 12.5V4.5h8l9 9-8 8z" /><Circle cx="8" cy="9" r="1.3" /></Base>
);
export const IconGlobe = (p: IconProps) => (
  <Base {...p}><Circle cx="12" cy="12" r="8.5" /><Path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5S9.5 6.1 12 3.5z" /></Base>
);
export const IconBox = (p: IconProps) => (
  <Base {...p}><Rect x="4" y="7" width="16" height="13" rx="1.5" /><Path d="M4 11h16M9 7V4.5h6V7" /></Base>
);
export const IconBook = (p: IconProps) => (
  <Base {...p}><Path d="M5 4.5h10.5A2.5 2.5 0 0 1 18 7v12.5H7.5A2.5 2.5 0 0 1 5 17z" /><Path d="M5 17a2.5 2.5 0 0 1 2.5-2.5H18" /></Base>
);

export const Icons = { search: IconSearch, camera: IconCamera, set: IconSet, fig: IconFig, part: IconPart, collection: IconCollection, grid: IconGrid, list: IconList, community: IconCommunity, filters: IconFilters, privacy: IconPrivacy, close: IconClose, back: IconBack, chev: IconChev, check: IconCheck, plus: IconPlus, minus: IconMinus, alert: IconAlert, sort: IconSort, share: IconShare, retry: IconRetry, eyeoff: IconEyeoff, eye: IconEye, gallery: IconGallery, flash: IconFlash, nocam: IconNocam, gear: IconGear, bell: IconBell, moon: IconMoon, palette: IconPalette, user: IconUser, pencil: IconPencil, download: IconDownload, logout: IconLogout, trash: IconTrash, tag: IconTag, globe: IconGlobe, box: IconBox, book: IconBook } as const;
export type IconName = keyof typeof Icons;
