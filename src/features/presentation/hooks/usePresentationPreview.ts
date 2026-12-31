import { useEffect } from 'react';
import { useAppPreviewStream } from '@/hooks/useAppPreviewStream';

/**
 * Keeps the desktop app preview stream active while the presentation screen is mounted.
 */
export function usePresentationPreview() {
  const preview = useAppPreviewStream();
  const { canStream, start, stop } = preview;

  useEffect(() => {
    if (canStream) {
      start();
    }
    return () => stop();
  }, [canStream, start, stop]);

  return preview;
}
