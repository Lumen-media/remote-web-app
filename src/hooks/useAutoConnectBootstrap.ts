import { useEffect } from 'react';
import { startAutoConnect } from '@/lib/auto-connect-controller';
import { useDeviceStore } from '@/stores/useDeviceStore';

/**
 * Mounted once by the root route. Triggers the global auto-connect flow
 * regardless of which route the app opened on, and re-evaluates when the
 * paired devices list changes. The controller itself deduplicates runs.
 */
export function useAutoConnectBootstrap() {
  useEffect(() => {
    startAutoConnect();

    return useDeviceStore.subscribe((state, prevState) => {
      if (state.pairedDevices === prevState.pairedDevices) return;
      if (state.pairedDevices.length > 0) {
        startAutoConnect();
      }
    });
  }, []);
}
