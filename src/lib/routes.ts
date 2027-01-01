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
