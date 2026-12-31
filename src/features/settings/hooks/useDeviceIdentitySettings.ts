import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export function useDeviceIdentitySettings() {
  const [deviceName, setDeviceName] = useState('');
  const [deviceId, setDeviceId] = useState('');

  useEffect(() => {
    setDeviceName(localStorage.getItem('lumen-device-name') || '');
    setDeviceId(localStorage.getItem('lumen-device-id') || '');
  }, []);

  const saveDeviceName = () => {
    const name = deviceName.trim();
    if (!name) {
      toast.error('Informe um nome para o dispositivo');
      return;
    }
    localStorage.setItem('lumen-device-name', name);
    toast.success('Nome do dispositivo salvo');
  };

  const copyDeviceId = async () => {
    if (!deviceId) return;
    try {
      await navigator.clipboard.writeText(deviceId);
      toast.success('ID copiado');
    } catch {
      toast.error('Não foi possível copiar');
    }
  };

  return {
    deviceName,
    setDeviceName,
    deviceId,
    saveDeviceName,
    copyDeviceId,
  };
}
