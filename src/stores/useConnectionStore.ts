import { create } from 'zustand';
import type { AuthOk, DeviceUpdated } from '@/api/types';
import type { Permissions } from '@/api/types/permissions';

export type AutoConnectStatus = 'idle' | 'connecting' | 'failed';
export type LocalNetworkPermission = PermissionState | 'denied' | null;

export interface ConnectionState {
  isConnected: boolean;
  isConnecting: boolean;
  auth: AuthOk | null;
  deviceInfo: DeviceUpdated | null;
  error: string | null;
  latencyMs: number | null;
  connectedHost: string | null;
  connectedPort: number | null;
  autoConnectStatus: AutoConnectStatus;
  autoConnectDevice: string | null;
  localNetworkPermission: LocalNetworkPermission;

  setConnected: (isConnected: boolean) => void;
  setConnecting: (isConnecting: boolean) => void;
  setAuth: (auth: AuthOk | null) => void;
  setDeviceInfo: (deviceInfo: DeviceUpdated | null) => void;
  setError: (error: string | null) => void;
  setLatency: (latencyMs: number | null) => void;
  setEndpoint: (host: string | null, port: number | null) => void;
  setAutoConnectStatus: (status: AutoConnectStatus) => void;
  setAutoConnectDevice: (device: string | null) => void;
  setLocalNetworkPermission: (permission: LocalNetworkPermission) => void;
  resetConnection: () => void;
}

type ConnectionSnapshot = Pick<
  ConnectionState,
  | 'isConnected'
  | 'isConnecting'
  | 'auth'
  | 'deviceInfo'
  | 'error'
  | 'latencyMs'
  | 'connectedHost'
  | 'connectedPort'
  | 'autoConnectStatus'
  | 'autoConnectDevice'
  | 'localNetworkPermission'
>;

// Initial state is in-memory only. Runtime connection state (isConnected, auth,
// latency, endpoint) must never be hydrated from localStorage, otherwise the UI
// boots pretending to be connected before the socket is actually open.
const INITIAL_STATE: ConnectionSnapshot = {
  isConnected: false,
  isConnecting: false,
  auth: null,
  deviceInfo: null,
  error: null,
  latencyMs: null,
  connectedHost: null,
  connectedPort: null,
  autoConnectStatus: 'idle',
  autoConnectDevice: null,
  localNetworkPermission: null,
};

export const useConnectionStore = create<ConnectionState>((set) => ({
  ...INITIAL_STATE,

  setConnected: (isConnected: boolean) => {
    set({ isConnected });
  },
  setConnecting: (isConnecting: boolean) => {
    set({ isConnecting });
  },
  setAuth: (auth: AuthOk | null) => {
    set({ auth });
  },
  setDeviceInfo: (deviceInfo: DeviceUpdated | null) => {
    set({ deviceInfo });
  },
  setError: (error: string | null) => {
    set({ error });
  },
  setLatency: (latencyMs: number | null) => {
    set({ latencyMs });
  },
  setEndpoint: (host: string | null, port: number | null) => {
    set({ connectedHost: host, connectedPort: port });
  },
  setAutoConnectStatus: (status: AutoConnectStatus) => {
    set({ autoConnectStatus: status });
  },
  setAutoConnectDevice: (device: string | null) => {
    set({ autoConnectDevice: device });
  },
  setLocalNetworkPermission: (permission: LocalNetworkPermission) => {
    set({ localNetworkPermission: permission });
  },
  resetConnection: () => {
    set({ ...INITIAL_STATE });
    // Remove legacy localStorage key on reset
    try {
      localStorage.removeItem('lumen-connection-state');
    } catch {
      // Ignore
    }
  },
}));

// Helper functions preserved from original
export function hasPermission(
  permissions: Permissions | undefined | null,
  permission: keyof Permissions
): boolean {
  return Boolean(permissions?.[permission]);
}

export function usePermission(permission: keyof Permissions): boolean {
  return useConnectionStore((s) => Boolean(s.auth?.permissions?.[permission]));
}