import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { useConnectionStore } from '@/stores/useConnectionStore';
import { useDeviceStore } from '@/stores/useDeviceStore';

export function useSessionSettings() {
  const navigate = useNavigate();
  const { isConnected, auth, disconnect, forgetDevice } = useLumenSocket();
  const connectedHost = useConnectionStore((s) => s.connectedHost);
  const connectedPort = useConnectionStore((s) => s.connectedPort);
  const { pairedDevices, removePairedDevice } = useDeviceStore();

  const handleDisconnect = () => {
    disconnect();
    toast('Desconectado do Lumen Desktop');
    navigate({ to: '/connect' });
  };

  const handleForgetCurrent = () => {
    if (!isConnected) {
      toast.error('Conecte-se a uma estação primeiro');
      return;
    }
    const key = connectedHost ? `${connectedHost}:${connectedPort ?? 8080}` : null;
    forgetDevice();
    if (key) removePairedDevice(key);
    localStorage.removeItem('lumen-access-token');
    localStorage.removeItem('lumen-device-id');
    toast('Dispositivo esquecido no desktop');
    disconnect();
    navigate({ to: '/connect' });
  };

  const handleRemovePaired = (key: string) => {
    removePairedDevice(key);
    toast('Estação removida deste aparelho');
  };

  const permissionEntries = auth?.permissions ? Object.entries(auth.permissions) : [];

  return {
    isConnected,
    auth,
    connectedHost,
    connectedPort,
    pairedDevices,
    permissionEntries,
    handleDisconnect,
    handleForgetCurrent,
    handleRemovePaired,
  };
}
