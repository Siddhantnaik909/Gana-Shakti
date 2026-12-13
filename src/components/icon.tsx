const paths: Record<string, string> = {
  image: "M3 3h18v18H3V3Zm0 13 5-5 4 4 3-3 6 6M16 7h.01",
  plus: "M12 5v14M5 12h14",
  file: "M14 2H5v20h14V7l-5-5ZM14 2v6h5M8 12h8M8 16h6",
  clipboard: "M9 4H5v18h14V4h-4M9 2h6v5H9V2Zm-1 9h8m-8 4h8",
  arrow: "M4 12h16m-6-6 6 6-6 6", check: "m5 12 4 4L19 6",
  tool: "M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18a2.1 2.1 0 0 0 3 3l5.3-5.3a5 5 0 0 0 6.4-6.4L15 12l-3-3 2.7-2.7Z",
  shield: "m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Zm-4 9 3 3 5-6",
  layers: "m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5",
  settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2",
  users: "M16 21v-3a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v3m17-7a4 4 0 0 1 3 4v3M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm7 0a4 4 0 0 1 0 8",
  phone: "M6 3H3v4c0 8 6 14 14 14h4v-4l-5-2-2 2a15 15 0 0 1-7-7l2-2-3-5Z",
  mail: "M3 5h18v14H3V5Zm0 1 9 7 9-7", search: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 6 6",
  cart: "M2 3h3l3 12h10l3-9H6M9 20h.01M18 20h.01", menu: "M3 6h18M3 12h18M3 18h18", close: "m6 6 12 12M6 18 18 6",
};
export function Icon({ name, className = "" }: { name: string; className?: string }) {
  return <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] ?? paths.arrow} /></svg>;
}
