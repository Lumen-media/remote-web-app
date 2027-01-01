import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { ROUTES } from '@/lib/routes';

const LEGACY_REDIRECTS = {
  '/hub/page': ROUTES.hubAlias,
  '/presentation/page': ROUTES.presentation,
  '/queue/page': ROUTES.queue,
  '/chat/page': ROUTES.chat,
  '/player/page': ROUTES.player,
  '/settings/page': ROUTES.settings,
  '/layout': ROUTES.hub,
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
