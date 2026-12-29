import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PairedDevice {
  key: string;
  desktopName: string;
  nickname?: string;
  deviceName: string;
  host: string;
  port: number;
  deviceId: string;
  accessToken: string;
  lastConnectedAt: number;
}

export interface DeviceState {
  pairedDevices: PairedDevice[];
  selectedDevice: PairedDevice | null;
  addPairedDevice: (device: PairedDevice) => void;
  removePairedDevice: (key: string) => void;
  selectDevice: (key: string) => void;
  clearAllDevices: () => void;
}

export const useDeviceStore = create<DeviceState>()(
  persist(
    (set, get) => ({
      pairedDevices: [],
      selectedDevice: null,

      addPairedDevice: (device: PairedDevice) => {
        const devices = get().pairedDevices;
        const existingIndex = devices.findIndex((d) => d.key === device.key);

        if (existingIndex >= 0) {
          const newDevices = [...devices];
          newDevices[existingIndex] = device;
          set({ pairedDevices: newDevices });
        } else {
          set({ pairedDevices: [...devices, device] });
        }
      },

      removePairedDevice: (key: string) => {
        const devices = get().pairedDevices;
        set({ pairedDevices: devices.filter((d) => d.key !== key) });
      },

      selectDevice: (key: string) => {
        const devices = get().pairedDevices;
        const device = devices.find((d) => d.key === key);
        if (device) {
          set({ selectedDevice: { ...device, lastConnectedAt: Date.now() } });
        }
      },

      clearAllDevices: () => {
        set({ pairedDevices: [], selectedDevice: null });
      },
    }),
    {
      name: 'lumen-paired-devices',
    },
  ),
);