/** Decorative 19 px line icons for actions (redesign guide 04A). Hidden from assistive technology. */
const PATHS = {
  right: "M4 12h16m-7-7 7 7-7 7",
  down: "M12 4v16M5 13l7 7 7-7",
  chevron: "M6 9l6 6 6-6",
  phone: "M7 3H4a1 1 0 0 0-1 1c0 9 8 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2c-3-1-6-4-7-7l2-2-2-5z",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5 5l14 14M19 5L5 19",
  shield: "M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5z M8 11l3 3 5-6",
  pin: "M19.5 10C19.5 15 12 22 12 22S4.5 15 4.5 10a7.5 7.5 0 0 1 15 0z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  person: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2c0-3 3-5 8-5s8 2 8 5v2",
  tower: "M2 21h20M4 21V4l10-2v19M14 8h6v13M8 7h2M8 11h2M8 15h2M17 12h.5M17 16h.5",
  home: "M2 11 12 3l10 8m-17-1v10h14V10M9 14l2 2 4-5",
  key: "M14 14a6 6 0 1 0-4-4l-8 8v4h4v-3h3v-3h3zM15 7h1",
  briefcase: "M3 8h18v12H3zM8 8V4h8v4M3 13h18M11 12v3h2v-3",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = "", size = 19 }: { name: IconName; className?: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={`nh-icon shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
