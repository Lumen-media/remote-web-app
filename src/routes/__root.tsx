import { createRootRoute, Link, Outlet } from '@tanstack/react-router';
import { useEffect } from 'react';
import { Toaster } from 'sonner';
import { useAutoConnectBootstrap } from '@/hooks/useAutoConnectBootstrap';
import { useLumenSocketBridge } from '@/hooks/useLumenSocket';
import { applyTheme, useThemeStore } from '@/stores/useThemeStore';

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-lumen-surface px-6 text-lumen-on-surface">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold text-lumen-primary">
          Página não encontrada
        </h1>
        <p className="mt-3 text-sm text-lumen-on-surface-variant">
          A página solicitada não existe.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-md bg-lumen-primary px-4 py-2 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-on-primary hover:bg-lumen-primary/90"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}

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
      <Outlet />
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
  notFoundComponent: NotFound,
});