import {
  Cable,
  Clapperboard,
  MessageSquare,
  Music,
  Presentation,
  Settings2,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { usePresentationStore } from '@/stores/usePresentationStore';
import { useQueueStore } from '@/stores/useQueueStore';

export interface HubModuleItem {
  title: string;
  subtitle: string;
  icon: ComponentType<{ className?: string }>;
  color: string;
  path: '/player' | '/presentation' | '/queue' | '/chat' | '/connect' | '/settings';
}

export function useHubModules(): HubModuleItem[] {
  const { currentMedia } = usePlayerStore();
  const { totalSlides } = usePresentationStore();
  const { items } = useQueueStore();

  return [
    {
      title: 'Lyrics & Louvor',
      subtitle: currentMedia?.title || 'Nenhuma faixa sincronizada',
      icon: Music,
      color: 'text-lumen-primary',
      path: '/player',
    },
    {
      title: 'PPTX & Slides',
      subtitle: totalSlides > 0 ? `${totalSlides} slides carregados` : 'Nenhum deck carregado',
      icon: Presentation,
      color: 'text-lumen-primary-fixed-dim',
      path: '/presentation',
    },
    {
      title: 'Mídia & BGM',
      subtitle: items.length > 0 ? `${items.length} itens na fila` : 'Fila vazia',
      icon: Clapperboard,
      color: 'text-lumen-secondary',
      path: '/queue',
    },
    {
      title: 'Chat & Interação',
      subtitle: 'Mensagens e reações',
      icon: MessageSquare,
      color: 'text-lumen-tertiary',
      path: '/chat',
    },
    {
      title: 'Conexão & Pareamento',
      subtitle: 'Estações, QR Code e token',
      icon: Cable,
      color: 'text-lumen-primary-fixed',
      path: '/connect',
    },
    {
      title: 'Ajustes do Dispositivo',
      subtitle: 'Nome do dispositivo',
      icon: Settings2,
      color: 'text-lumen-secondary-fixed',
      path: '/settings',
    },
  ];
}
