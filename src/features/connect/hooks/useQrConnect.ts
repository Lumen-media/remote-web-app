import { useEffect, useState } from 'react';
import { useQRScanner } from '@/hooks/useQRScanner';

interface UseQrConnectOptions {
  setIpInput: (value: string) => void;
  setTokenInput: (value: string) => void;
}

export function useQrConnect({ setIpInput, setTokenInput }: UseQrConnectOptions) {
  const scanner = useQRScanner();
  const [showScanner, setShowScanner] = useState(false);

  useEffect(() => {
    if (scanner.result) {
      const data = scanner.result;
      setIpInput(`${data.ip}:${data.port}`);
      setTokenInput(data.token);
      setShowScanner(false);
      scanner.stopScanning();
    }
  }, [scanner.result, setIpInput, setTokenInput, scanner.stopScanning]);

  useEffect(() => {
    if (showScanner) {
      scanner.startScanning();
    } else {
      scanner.stopScanning();
    }
  }, [showScanner, scanner.startScanning, scanner.stopScanning]);

  const openScanner = () => setShowScanner(true);

  const closeScanner = () => {
    setShowScanner(false);
    scanner.stopScanning();
  };

  return {
    showScanner,
    scanner,
    openScanner,
    closeScanner,
  };
}
