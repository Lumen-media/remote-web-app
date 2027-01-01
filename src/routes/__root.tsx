import { createRootRoute, Outlet } from '@tanstack/react-router';
import { useEffect } from 'react';
import { Toaster } from 'sonner';
import { RouteError } from '@/components/feedback/RouteError';
import { RouteNotFound } from '@/components/feedback/RouteNotFound';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { useAutoConnectBootstrap } from '@/hooks/useAutoConnectBootstrap';
import { useLumenSocketBridge } from '@/hooks/useLumenSocket';
import { applyTheme, useThemeStore } from '@/stores/useThemeStore';

function RootComponent() {
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Bootstrap auto-connect: mounted once, subscribes to devices, starts auto-connect
  // The 'started' flag in the controller prevents double execution (StrictMode)
  useAutoConnectBootstrap();

  useLumenSocketBridge();

  return (
    <>
      <AppHeader />
      <Outlet />
      <BottomNav />
      <Toaster
        position="top-right"
        richColors
        closeButton
        offset={{ top: 'calc(env(safe-area-inset-top, 0px) + 72px)', right: 16 }}
        mobileOffset={{ top: 'calc(env(safe-area-inset-top, 0px) + 72px)', right: 12 }}
      />
    </>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: RouteNotFound,
  errorComponent: RouteError,
});
