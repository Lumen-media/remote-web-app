import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { socket } from '@/api/lumen-socket';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { ROUTES } from '@/lib/routes';
import { useConnectionStore } from '@/stores/useConnectionStore';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { ConnectAlerts } from './components/ConnectAlerts';
import { ConnectHeaderActions } from './components/ConnectHeaderActions';
import { ConnectionStatusCard } from './components/ConnectionStatusCard';
import { ConnectMethodButtons } from './components/ConnectMethodButtons';
import { DeviceIdentityCard } from './components/DeviceIdentityCard';
import { ManualConnectForm } from './components/ManualConnectForm';
import { PairedDevicesSection } from './components/PairedDevicesSection';
import { QrScannerModal } from './components/QrScannerModal';
import { SessionFooter } from './components/SessionFooter';
import { useConnectFlow } from './hooks/useConnectFlow';
import { useConnectForm } from './hooks/useConnectForm';
import { useQrConnect } from './hooks/useQrConnect';
import { useDeviceIdentitySettings } from '@/features/settings/hooks/useDeviceIdentitySettings';

export function ConnectPage() {
  const navigate = useNavigate();
  const { pairedDevices, removePairedDevice } = useDeviceStore();
  const latencyMs = useConnectionStore((s) => s.latencyMs);
  const autoConnectStatus = useConnectionStore((s) => s.autoConnectStatus);
  const autoConnectDevice = useConnectionStore((s) => s.autoConnectDevice);
  const localNetworkPermission = useConnectionStore((s) => s.localNetworkPermission);

  const {
    ipInput,
    tokenInput,
    setIpInput,
    setTokenInput,
    ipInputRef,
    deviceName,
    parseHostPort,
    handlePaste,
  } = useConnectForm();

  const flow = useConnectFlow({
    ipInput,
    tokenInput,
    parseHostPort,
    localNetworkPermission,
  });

  const { showScanner, scanner, openScanner, closeScanner } = useQrConnect({
    setIpInput,
    setTokenInput,
  });

  const identity = useDeviceIdentitySettings();
  const [showManual, setShowManual] = useState(false);

  const openManualForm = () => {
    setShowManual(true);
    requestAnimationFrame(() => ipInputRef.current?.focus());
  };

  return (
    <div className="min-h-screen bg-lumen-surface font-sans text-lumen-on-surface">
      <AppHeader
        connected={flow.connected}
        actions={
          <ConnectHeaderActions
            onOpenManual={openManualForm}
            onNetworkDiagnostics={flow.handleNetworkDiagnostics}
            onReconnect={flow.handleReconnect}
            onOpenSettings={() => navigate({ to: ROUTES.settings })}
          />
        }
      />

      <main className="relative flex w-full flex-col px-3.5 pt-[calc(4rem+env(safe-area-inset-top,0px))]">
        <div className="flex w-full flex-col space-y-3.5 pb-24">
          <DeviceIdentityCard
            deviceName={identity.deviceName}
            onDeviceNameChange={identity.setDeviceName}
            onSaveName={identity.saveDeviceName}
          />

          {/* Primary Actions: QR Scanner & Manual Pairing */}
          <div className="grid grid-cols-1 gap-2.5">
            <ConnectMethodButtons
              connecting={flow.connecting}
              showManual={showManual}
              onOpenScanner={openScanner}
              onToggleManual={() => setShowManual((v) => !v)}
            />

            {showManual && (
              <ManualConnectForm
                ipInput={ipInput}
                tokenInput={tokenInput}
                onIpChange={setIpInput}
                onTokenChange={setTokenInput}
                ipInputRef={ipInputRef}
                onPaste={handlePaste}
                connecting={flow.connecting}
                onSubmit={flow.handleConnect}
              />
            )}
          </div>

          {/* Active Connection Status & Telemetry Card */}
          <ConnectionStatusCard
            connected={flow.connected}
            autoConnectStatus={autoConnectStatus}
            hostPort={flow.hostPort}
            latencyMs={latencyMs}
            networkLabel={flow.networkLabel}
            connecting={flow.connecting}
            pairedDevicesCount={pairedDevices.length}
            onCopyHost={flow.handleCopyHost}
            onReconnect={flow.handleReconnect}
            onDisconnect={flow.handleDisconnect}
          />

          <ConnectAlerts
            autoConnectStatus={autoConnectStatus}
            autoConnectDevice={autoConnectDevice}
            socketError={flow.socketError}
            permissionError={flow.permissionError}
            localNetworkPermission={localNetworkPermission}
          />

          {/* Known & Paired Devices List */}
          <PairedDevicesSection
            pairedDevices={pairedDevices}
            connected={flow.connected}
            socketHost={socket.host}
            socketPort={socket.port}
            connecting={flow.connecting}
            onConnectDevice={flow.connectPairedDevice}
            onRemoveDevice={removePairedDevice}
          />

          <SessionFooter sessionId={flow.auth?.session_id} />
        </div>
      </main>

      <BottomNav active="connection" />

      {showScanner && (
        <QrScannerModal
          scanning={scanner.scanning}
          error={scanner.error}
          onClose={closeScanner}
        />
      )}
    </div>
  );
}
