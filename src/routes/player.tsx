import { createFileRoute } from '@tanstack/react-router';
import { PlayerPage } from '@/features/player';

export const Route = createFileRoute('/player')({
  component: PlayerPage,
});
