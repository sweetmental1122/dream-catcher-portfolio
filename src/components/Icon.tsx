/**
 * A small inline icon set (24px grid, stroke-based) so the UI has no icon
 * font or extra request. Colour follows `currentColor`.
 */
const PATHS: Record<string, string> = {
  layers: "M12 3 3 8l9 5 9-5-9-5Z M3 13l9 5 9-5 M3 17.5l9 5 9-5",
  flow: "M6 4.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z M18 4.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z M12 15.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z M7.4 8l3.4 7.6 M16.6 8l-3.4 7.6",
  code: "m8 7-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M4 21a8 8 0 0 1 16 0",
  mail: "M3.5 6h17v12h-17z M3.5 6.5l8.5 6.5 8.5-6.5",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M3 12h18 M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z",
  grid: "M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z",
  arrow: "M5 12h14 M13 6l6 6-6 6",
  external: "M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6",
  check: "m5 12.5 4.5 4.5L19 7.5",
  cloud: "M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.5 1.6A3.8 3.8 0 0 1 17.5 18Z",
  cart: "M3 4h2.5l2.2 11h10.6l2-8H6.4 M9.5 19.5a1 1 0 1 0 0 .01 M17 19.5a1 1 0 1 0 0 .01",
  sparkles: "M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8Z M18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z",
  shield: "M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6Z M8.8 12l2.3 2.3 4.2-4.3",
  calendar: "M4 6h16v14H4z M4 10h16 M8 3.5v4 M16 3.5v4",
  pin: "M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  monitor: "M3.5 5h17v11h-17z M9 20h6 M12 16v4",
  briefcase: "M4 8h16v11H4z M9 8V5.5h6V8 M4 13h16",
  phone: "M7.5 3h9v18h-9z M11 18h2",
  chat: "M4.5 5h15v10.5H10L5.5 19v-3.5h-1z",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z M15.5 15.5 20 20",
  target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M12 2.5v2.5 M12 19v2.5 M2.5 12H5 M19 12h2.5 M5.3 5.3l1.8 1.8 M16.9 16.9l1.8 1.8 M18.7 5.3l-1.8 1.8 M7.1 16.9l-1.8 1.8",
  bolt: "M13 3 5 13.5h6L10 21l8-10.5h-6Z",
  server: "M4 4.5h16v6H4z M4 13.5h16v6H4z M7.5 7.5h.01 M7.5 16.5h.01",
  palette: "M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-1.2-1-1.5-1-2.5s.8-1.5 2-1.5H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5Z M7.5 11.5h.01 M10 7.5h.01 M14.5 7.5h.01",
  database: "M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3Z M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  award: "M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z M8.5 14 7 21l5-2.5 5 2.5-1.5-7",
  menu: "M4 7h16 M4 12h16 M4 17h16",
  close: "M6 6l12 12 M18 6 6 18",
  plus: "M12 5v14 M5 12h14",
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]!.split(" M").map((d, i) => (
        <path key={i} d={i === 0 ? d : `M${d}`} />
      ))}
    </svg>
  );
}
