import { useNavigate } from '@tanstack/react-router';
import { AppShell } from '@/components/layout/AppShell';
import { HeaderActionsSlot } from '@/components/layout/HeaderActionsSlot';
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
    <AppShell showMiniPlayer={false}>
      <HeaderActionsSlot>
        <SettingsHeaderActions
          onBack={() => window.history.back()}
          onOpenConnection={() => navigate({ to: ROUTES.connect })}
        />
      </HeaderActionsSlot>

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
    </AppShell>
  );
}
