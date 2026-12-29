import { useEffect, useState, useRef, useCallback } from 'react';

export interface QRScanResult {
  ip: string;
  port: number;
  token: string;
}

export function useQRScanner() {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<QRScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const html5QrcodeRef = useRef<any>(null);
  const isScanningRef = useRef(false);

  const startScanning = useCallback(async () => {
    if (isScanningRef.current) return;
    
    setScanning(true);
    setError(null);
    setResult(null);
    isScanningRef.current = true;

    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const html5Qrcode = new Html5Qrcode('qr-reader');
      html5QrcodeRef.current = html5Qrcode;

      await html5Qrcode.start(
        { facingMode: 'environment' },
        { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0
        },
        (decodedText: string) => {
          try {
            const data = JSON.parse(decodedText) as QRScanResult;
            if (data.ip && data.token) {
              setResult(data);
              stopScanning();
            }
          } catch (e) {
            // Ignore invalid QR codes
            console.debug('Invalid QR data:', decodedText);
          }
        },
        (errorMessage: string) => {
          // Not an error, just scan attempts
        }
      );
    } catch (e) {
      console.error('QR Scanner error:', e);
      setError('Falha ao acessar a câmera. Verifique as permissões.');
      setScanning(false);
      isScanningRef.current = false;
    }
  }, []);

  const stopScanning = useCallback(async () => {
    if (!isScanningRef.current) return;
    
    isScanningRef.current = false;
    
    if (html5QrcodeRef.current) {
      try {
        await html5QrcodeRef.current.stop();
      } catch (e) {
        console.debug('Error stopping scanner:', e);
      }
      html5QrcodeRef.current = null;
    }
    
    setScanning(false);
  }, []);

  const clearResult = useCallback(() => {
    setResult(null);
  }, []);

  useEffect(() => {
    return () => {
      if (isScanningRef.current) {
        stopScanning();
      }
    };
  }, [stopScanning]);

  return {
    scanning,
    result,
    error,
    startScanning,
    stopScanning,
    clearResult,
    isBarcodeDetectionAvailable: true, // Always true since we use library
  };
}