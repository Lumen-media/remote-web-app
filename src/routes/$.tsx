import { createFileRoute, notFound, redirect } from '@tanstack/react-router';

const LEGACY_REDIRECTS = {
  '/hub/page': '/hub',
  '/presentation/page': '/presentation',
  '/queue/page': '/queue',
  '/chat/page': '/chat',
  '/player/page': '/player',
  '/settings/page': '/settings',
  '/layout': '/',
} as const;

type LegacyPath = keyof typeof LEGACY_REDIRECTS;

export const Route = createFileRoute('/$')({
  beforeLoad({ location }) {
    const pathname = location.pathname.replace(/\/+$/, '') || '/';

    if (pathname in LEGACY_REDIRECTS) {
      throw redirect({ to: LEGACY_REDIRECTS[pathname as LegacyPath] });
    }

    throw notFound();
  },
});
