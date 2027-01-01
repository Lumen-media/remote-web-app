export const ROUTES = {
  hub: '/',
  hubAlias: '/hub',
  connect: '/connect',
  presentation: '/presentation',
  queue: '/queue',
  player: '/player',
  chat: '/chat',
  settings: '/settings',
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

/** Paths whose persistent header switches to the compact height. */
export function isCompactHeaderPath(pathname: string): boolean {
  return (pathname.replace(/\/+$/, '') || '/') === ROUTES.presentation;
}
