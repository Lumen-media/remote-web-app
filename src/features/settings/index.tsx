import { useNavigate } from '@tanstack/react-router';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { ROUTES } from '@/lib/routes';
import { DeviceIdentitySettingsCard } from './components/DeviceIdentitySettingsCard';
import { PairedStationsCard } from './components/PairedStationsCard';
import { SessionSettingsCard } from './components/SessionSettingsCard';
import { SettingsHeaderActions } from './components/SettingsHeaderActions';
import { useDeviceIdentitySettings } from './hooks/useDeviceIdentitySettings';
import { useSessionSettings } from './hooks/useSessionSettings';

export function SettingsPage() {
  const navigate = useNavigate();
  const identity = useDeviceIdentitySettings();
  const session = useSessionSettings();

  return (
    <div className="min-h-screen bg-lumen-surface font-sans text-lumen-on-surface">
      <AppHeader
        connected={session.isConnected}
        actions={
          <SettingsHeaderActions
            onBack={() => window.history.back()}
            onOpenConnection={() => navigate({ to: ROUTES.connect })}
          />
        }
      />

      <main className="relative flex w-full flex-col px-3.5 pt-[calc(4rem+env(safe-area-inset-top,0px))]">
        <div className="flex w-full flex-col gap-3.5 pb-28">
          <DeviceIdentitySettingsCard
            deviceName={identity.deviceName}
            deviceId={identity.deviceId}
            onDeviceNameChange={identity.setDeviceName}
            onSaveName={identity.saveDeviceName}
            onCopyDeviceId={identity.copyDeviceId}
          />

          <SessionSettingsCard
            isConnected={session.isConnected}
            auth={session.auth}
            connectedHost={session.connectedHost}
            connectedPort={session.connectedPort}
            permissionEntries={session.permissionEntries}
            onDisconnect={session.handleDisconnect}
            onForgetCurrent={session.handleForgetCurrent}
          />

          <PairedStationsCard
            pairedDevices={session.pairedDevices}
            onRemove={session.handleRemovePaired}
          />
        </div>
      </main>

      <BottomNav active="connection" />
    </div>
  );
}
