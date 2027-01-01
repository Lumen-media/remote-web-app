import type { ErrorComponentProps } from '@tanstack/react-router';

export function RouteError({ error, reset }: ErrorComponentProps) {
  const message = error instanceof Error ? error.message : 'Erro inesperado.';
  return (
    <div className="flex min-h-dvh items-center justify-center bg-lumen-surface px-6 pt-[calc(var(--app-header-h)+env(safe-area-inset-top,0px)+var(--app-page-gap))] pb-[calc(var(--app-nav-h)+env(safe-area-inset-bottom,0px)+var(--app-page-gap))] text-lumen-on-surface">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold text-lumen-error">Algo deu errado</h1>
        <p className="mt-3 text-sm text-lumen-on-surface-variant">{message}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-md bg-lumen-primary px-4 py-2 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-lumen-on-primary hover:bg-lumen-primary/90"
        >
          Tentar novamente
        </button>
      </div>
    </div>
  );
}
