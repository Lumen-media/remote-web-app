import { createRootRoute, Outlet, Link, useNavigate, useLocation } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { useLumenSocket } from '@/hooks/useLumenSocket';
import { Button } from '@/components/ui/button';
import { socket } from '@/api/lumen-socket';

import { Route as RootRoute } from './__root';

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  const { pairedDevices, selectedDevice, selectDevice } = useDeviceStore();
  const { isConnected, connect } = useLumenSocket();
  const navigate = useNavigate();
  const location = useLocation();

  // Auto-connect to selected device
  useEffect(() => {
    if (selectedDevice && !isConnected) {
      connect(selectedDevice.host, 8080).catch(console.error);
    }
  }, [selectedDevice, isConnected]);

  // Listen for auth_ok to navigate to player
  useEffect(() => {
    const unregister = socket.on('auth_ok', () => {
      navigate({ to: '/player/page' });
    });
    return unregister;
  }, [navigate]);

  // If connected, show player layout with bottom nav
  if (isConnected && selectedDevice) {
    return (
      <>
        <Outlet />
        <BottomNav location={location} navigate={navigate} />
      </>
    );
  }

  // Not connected - show pairing screen with device selector at bottom
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b p-4">
        <h1 className="text-xl font-semibold">Lumen PWA Remote</h1>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      {pairedDevices.length > 0 && (
        <footer className="border-t p-4 bg-card">
          <p className="text-sm text-muted-foreground text-center mb-2">
            Dispositivos pareados: {pairedDevices.length}
          </p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {pairedDevices.map((device) => (
              <Button
                key={device.key}
                variant={selectedDevice?.key === device.key ? 'default' : 'outline'}
                className="whitespace-nowrap"
                onClick={() => selectDevice(device.key)}
              >
                {device.nickname || device.desktopName}
              </Button>
            ))}
          </div>
        </footer>
      )}
    </div>
  );
}

function BottomNav({ location, navigate }: { location: { pathname: string }, navigate: (to: any) => void }) {
  const navItems = [
    { path: '/player/page', label: 'Player', icon: '▶' },
    { path: '/queue/page', label: 'Fila', icon: '📋' },
    { path: '/presentation/page', label: 'Apresentação', icon: '📊' },
    { path: '/chat/page', label: 'Chat', icon: '💬' },
    { path: '/settings/page', label: 'Ajustes', icon: '⚙' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card p-2 safe-area-bottom">
      <div className="flex justify-around max-w-2xl mx-auto">
        {navItems.map((item) => (
          <Button
            key={item.path}
            variant={location.pathname.startsWith(item.path) ? 'default' : 'ghost'}
            className="flex flex-col items-center gap-1 px-3 py-2 min-w-0"
            onClick={() => navigate({ to: item.path })}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-xs font-medium truncate">{item.label}</span>
          </Button>
        ))}
      </div>
    </nav>
  );
}