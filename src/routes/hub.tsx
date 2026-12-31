import { createFileRoute } from '@tanstack/react-router';
import { HubPage } from '@/features/hub';

export const Route = createFileRoute('/hub')({
  component: HubPage,
});
