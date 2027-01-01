import {
  Cable,
  Clapperboard,
  MessageSquare,
  Music,
  Presentation,
  Settings2,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { ROUTES } from '@/lib/routes';
import type { AppRoute } from '@/lib/routes';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { usePresentationStore } from '@/stores/usePresentationStore';
import { useQueueStore } from '@/stores/useQueueStore';

export interface HubModuleItem {
  title: string;
  subtitle: string;
  icon: ComponentType<{ className?: string }>;
  color: string;
  path: AppRoute;
}

export function useHubModules(): HubModuleItem[] {
  const { currentMedia } = usePlayerStore();
  const { totalSlides } = usePresentationStore();
  const { items } = useQueueStore();

  return [
    {
      title: 'Lyrics & Worship',
      subtitle: currentMedia?.title || 'No track synced',
      icon: Music,
      color: 'text-lumen-primary',
      path: ROUTES.player,
    },
    {
      title: 'PPTX & Slides',
      subtitle: totalSlides > 0 ? `${totalSlides} slides loaded` : 'No deck loaded',
      icon: Presentation,
      color: 'text-lumen-primary-fixed-dim',
      path: ROUTES.presentation,
    },
    {
      title: 'Media & BGM',
      subtitle: items.length > 0 ? `${items.length} items in queue` : 'Queue empty',
      icon: Clapperboard,
      color: 'text-lumen-secondary',
      path: ROUTES.queue,
    },
    {
      title: 'Chat & Interaction',
      subtitle: 'Messages and reactions',
      icon: MessageSquare,
      color: 'text-lumen-tertiary',
      path: ROUTES.chat,
    },
    {
      title: 'Connection & Pairing',
      subtitle: 'Stations, QR code and token',
      icon: Cable,
      color: 'text-lumen-primary-fixed',
      path: ROUTES.connect,
    },
    {
      title: 'Device Settings',
      subtitle: 'Device name',
      icon: Settings2,
      color: 'text-lumen-secondary-fixed',
      path: ROUTES.settings,
    },
  ];
}
