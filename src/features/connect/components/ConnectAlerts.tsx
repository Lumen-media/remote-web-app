import type { AutoConnectStatus, LocalNetworkPermission } from '@/stores/useConnectionStore';

interface ConnectAlertsProps {
  autoConnectStatus: AutoConnectStatus;
  autoConnectDevice: string | null;
  socketError: string | null;
  permissionError: boolean;
  localNetworkPermission: LocalNetworkPermission;
}

export function ConnectAlerts({
  autoConnectStatus,
  autoConnectDevice,
  socketError,
  permissionError,
  localNetworkPermission,
}: ConnectAlertsProps) {
  return (
    <>
      {autoConnectStatus === 'connecting' && autoConnectDevice && (
        <p className="px-1 text-[12px] leading-[18px] text-lumen-on-surface-variant">
          Reconnecting automatically to {autoConnectDevice}...
        </p>
      )}

      {autoConnectStatus === 'failed' && (
        <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[12px] leading-[18px] text-amber-400">
          Could not reconnect automatically. Connect manually or re-pair via QR Code.
        </p>
      )}

      {socketError && (
        <p className="rounded-lg border border-lumen-error/30 bg-lumen-error-container/30 px-3 py-2 text-[12px] leading-[18px] text-lumen-error">
          {socketError}
        </p>
      )}

      {localNetworkPermission === 'denied' && !permissionError && (
        <p className="rounded-lg border border-lumen-error/30 bg-lumen-error-container/30 px-3 py-2 text-[12px] leading-[18px] text-lumen-error">
          Local network permission denied. Enable it in your browser settings.
        </p>
      )}

      {permissionError && (
        <p className="rounded-lg border border-lumen-error/30 bg-lumen-error-container/30 px-3 py-2 text-[12px] leading-[18px] text-lumen-error">
          Local network permission denied. Enable it in your browser settings.
        </p>
      )}
    </>
  );
}