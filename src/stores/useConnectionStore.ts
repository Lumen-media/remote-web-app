import { create } from 'zustand';
import type { AuthOk, DeviceUpdated } from '@/api/types';
import type { Permissions } from '@/api/types/permissions';

export interface ConnectionState {
  isConnected: boolean;
  isConnecting: boolean;
  auth: AuthOk | null;
  deviceInfo: DeviceUpdated | null;
  error: string | null;
  latencyMs: number | null;
  connectedHost: string | null;
  connectedPort: number | null;

  setConnected: (connected: boolean) => void;
  setConnecting: (connecting: boolean) => void;
  setAuth: (auth: AuthOk | null) => void;
  setDeviceInfo: (info: DeviceUpdated | null) => void;
  setError: (error: string | null) => void;
  setLatency: (latencyMs: number | null) => void;
  setEndpoint: (host: string | null, port: number | null) => void;
  resetConnection: () => void;
}

export const useConnectionStore = create<ConnectionState>((set) => ({
  isConnected: false,
  isConnecting: false,
  auth: null,
  deviceInfo: null,
  error: null,
  latencyMs: null,
  connectedHost: null,
  connectedPort: null,

  setConnected: (isConnected) => set({ isConnected }),
  setConnecting: (isConnecting) => set({ isConnecting }),
  setAuth: (auth) => set({ auth }),
  setDeviceInfo: (deviceInfo) => set({ deviceInfo }),
  setError: (error) => set({ error }),
  setLatency: (latencyMs) => set({ latencyMs }),
  setEndpoint: (connectedHost, connectedPort) => set({ connectedHost, connectedPort }),
  resetConnection: () =>
    set({
      isConnected: false,
      isConnecting: false,
      auth: null,
      error: null,
      latencyMs: null,
    }),
}));

export function hasPermission(
  permissions: Permissions | undefined | null,
  permission: keyof Permissions
): boolean {
  return Boolean(permissions?.[permission]);
}

export function usePermission(permission: keyof Permissions): boolean {
  return useConnectionStore((s) => Boolean(s.auth?.permissions?.[permission]));
}
