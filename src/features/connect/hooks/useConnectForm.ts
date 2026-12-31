import { useRef, useState } from 'react';
import { getDeviceName } from '@/lib/device-name';

export interface ConnectFormValues {
  ipInput: string;
  tokenInput: string;
}

export interface UseConnectFormReturn {
  ipInput: string;
  tokenInput: string;
  setIpInput: (value: string) => void;
  setTokenInput: (value: string) => void;
  ipInputRef: React.RefObject<HTMLInputElement | null>;
  deviceName: string;
  localNetworkPermission: PermissionState | 'denied';
  setLocalNetworkPermission: (val: PermissionState | 'denied') => void;
  parseHostPort: (input: string) => { host: string; port: number };
  handlePaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
}

export function useConnectForm(): UseConnectFormReturn {
  const [ipInput, setIpInput] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [localNetworkPermission, setLocalNetworkPermission] = useState<
    PermissionState | 'denied'
  >('denied');
  const ipInputRef = useRef<HTMLInputElement>(null);
  const [deviceName] = useState<string>(() => {
    if (typeof window === 'undefined') return 'lumen-pwa';
    return localStorage.getItem('lumen-device-name') || getDeviceName();
  });

  const parseHostPort = (input: string): { host: string; port: number } => {
    const clean = input.replace(/^wss?:\/\//, '');
    const lastColon = clean.lastIndexOf(':');
    if (lastColon === -1) {
      return { host: clean, port: 8080 };
    }
    const host = clean.substring(0, lastColon);
    const portStr = clean.substring(lastColon + 1);
    const port = parseInt(portStr, 10);
    return { host, port: Number.isNaN(port) ? 8080 : port };
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pastedText = e.clipboardData.getData('text').trim();
    const slashIndex = pastedText.lastIndexOf('/');
    if (slashIndex !== -1) {
      const beforeSlash = pastedText.substring(0, slashIndex);
      const token = pastedText.substring(slashIndex + 1);
      if (beforeSlash.includes(':')) {
        e.preventDefault();
        setIpInput(beforeSlash);
        setTokenInput(token);
        return;
      }
    }
  };

  return {
    ipInput,
    tokenInput,
    setIpInput,
    setTokenInput,
    ipInputRef,
    deviceName,
    localNetworkPermission,
    setLocalNetworkPermission,
    parseHostPort,
    handlePaste,
  };
}