import { createPortal } from 'react-dom';
import { useSyncExternalStore, type ReactNode } from 'react';

let slot: HTMLElement | null = null;
const listeners = new Set<() => void>();

export function setHeaderActionsSlot(el: HTMLElement | null) {
  slot = el;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return slot;
}

function getServerSnapshot() {
  return null;
}

/** Renders its children inside the persistent AppHeader actions area. */
export function HeaderActionsSlot({ children }: { children: ReactNode }) {
  const el = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!el) return null;
  return createPortal(children, el);
}
