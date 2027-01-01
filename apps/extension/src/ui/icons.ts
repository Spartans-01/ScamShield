/** The one icon set of the extension: 24 px grid, drawn with the current text colour. */
const PATHS = {
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.5 6.6 4.7a2.4 2.4 0 0 0 2.8 0L20 7.5"/>',
  phone:
    '<path d="M8.6 4.2 7.4 3.6a2 2 0 0 0-2.3.4L3.9 5.2a2.6 2.6 0 0 0-.7 2.3A17.4 17.4 0 0 0 16.5 20.8a2.6 2.6 0 0 0 2.3-.7l1.2-1.2a2 2 0 0 0 .4-2.3l-.6-1.2a2 2 0 0 0-2.4-1l-2 .7a14 14 0 0 1-5.5-5.5l.7-2a2 2 0 0 0-1-2.4Z"/>',
  bank: '<path d="m4 9 8-5 8 5"/><path d="M4 9h16M6 9v8M10 9v8M14 9v8M18 9v8M4 20h16"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h3"/>',
  pin: '<path d="M19 10.4c0 4.9-5 9.1-6.4 10.2a1 1 0 0 1-1.2 0C10 19.5 5 15.3 5 10.4a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10.3" r="2.5"/>',
  tag: '<path d="M4 5v5.6a2 2 0 0 0 .6 1.4l7.9 7.9a2 2 0 0 0 2.8 0l4.7-4.7a2 2 0 0 0 0-2.8L12.1 4.6A2 2 0 0 0 10.6 4H5a1 1 0 0 0-1 1Z"/><circle cx="8.3" cy="8.3" r=".9" fill="currentColor" stroke="none"/>',
  badge:
    '<rect x="4" y="6" width="16" height="14" rx="3"/><path d="M12 3v5M9 16.5c.6-1.2 1.7-1.8 3-1.8s2.4.6 3 1.8"/><circle cx="12" cy="12" r="1.6"/>',
  key: '<circle cx="8" cy="15.5" r="4.5"/><path d="m11.3 12.2 8.2-8.2M16 7.5l2.7 2.7M13.7 9.8l1.7 1.7"/>',
  people:
    '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.8 19.5a6.3 6.3 0 0 1 12.4 0M16 5.3a3.5 3.5 0 0 1 0 6.4M18 14.2a6.3 6.3 0 0 1 3.2 5.3"/>',
  flag: '<path d="M5 21V4.5M5 5c4-2.5 8 2.5 14 0v9c-6 2.5-10-2.5-14 0"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3.5-3.5a4 4 0 0 0-5.7-5.7L12.3 6"/><path d="M14 10a4 4 0 0 0-5.7 0l-3.5 3.5a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  mask: '<path d="M4 6.5c5 1.5 11 1.5 16 0v5.5c0 4.5-3.5 8-8 8s-8-3.5-8-8Z"/><path d="M8 11h1.5M14.5 11H16M9.5 15.5c1.5-1 3.5-1 5 0"/>',
  user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5a7.7 7.7 0 0 1 15 0"/>',
  chat: '<path d="M20.5 12a7.5 7.5 0 0 1-8 7.5 9 9 0 0 1-3.3-.6L4 20.5l1.3-4A7.5 7.5 0 1 1 20.5 12Z"/>',
  lock: '<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  unlock:
    '<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 7.7-1.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  close: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  replay:
    '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5L4.5 8.7"/><path d="M4.5 4.5v4.2h4.2"/>',
  sparkle:
    '<path d="M12 4.5 13.7 10 19.5 12l-5.8 2L12 19.5 10.3 14 4.5 12l5.8-2Z"/>',
  pencil:
    '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19Z"/><path d="m14.5 6.5 3 3"/>',
  trash:
    '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 11.2a2 2 0 0 0 2 1.8h5.4a2 2 0 0 0 2-1.8L17.5 7M10.2 11v5M13.8 11v5"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1"/>',
  moon: '<path d="M20 14.2A8.2 8.2 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2Z"/>',
  alert:
    '<path d="M10.3 4.6 3.2 17a2 2 0 0 0 1.7 3h14.2a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z"/><path d="M12 9.5v4M12 16.6v.1"/>',
  arrow: '<path d="M7 17 17 7M9 7h8v8"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
} as const;

export type IconName = keyof typeof PATHS;

export function icon(name: IconName, size = 16): string {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;
}

/** The ScamShield guard: a shield with two eyes. Its colour follows the verdict. */
export function guard(size = 40): string {
  return `<svg class="guard-mark" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path class="guard-body" d="M11.1 1.8a2.6 2.6 0 0 1 1.8 0l6.3 2.3a2.5 2.5 0 0 1 1.65 2.35v5.35c0 5-3.35 8.5-7.9 10.3a2.5 2.5 0 0 1-1.9 0c-4.55-1.8-7.9-5.3-7.9-10.3V6.45A2.5 2.5 0 0 1 4.8 4.1Z"/><g class="guard-eyes"><rect x="7.9" y="8.6" width="2.3" height="4.7" rx="1.15"/><rect x="13.8" y="8.6" width="2.3" height="4.7" rx="1.15"/></g></svg>`;
}
