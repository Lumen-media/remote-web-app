import { createFileRoute } from '@tanstack/react-router';
import { PresentationPage } from '@/features/presentation';

export const Route = createFileRoute('/presentation')({
  component: PresentationPage,
});
