import { socket } from '@/api/lumen-socket';
import { checkLocalNetworkPermission } from '@/features/connect/lib/local-network';
import { useConnectionStore } from '@/stores/useConnectionStore';
import { useDeviceStore } from '@/stores/useDeviceStore';

const MAX_ATTEMPTS = 5;
const AUTH_TIMEOUT_MS = 4000;

// Module-level state: one auto-connect run per app load (StrictMode-safe).
let started = false;
let running = false;
// Incremented on cancel; in-flight runs capture the value they started with
// and abort as soon as it changes.
let generation = 0;

// Pending waits (auth listeners, retry sleeps) register here so a cancel can
// settle and clean them up immediately instead of waiting for the timeout.
const cancelListeners = new Set<() => void>();

function onCancel(listener: () => void): () => void {
  cancelListeners.add(listener);
  return () => {
    cancelListeners.delete(listener);
  };
}

type AuthResult = 'ok' | 'fail' | 'timeout' | 'cancelled';

/** Waits for auth_ok/auth_fail after sending `auth`; resolves 'timeout' after `timeoutMs`, 'cancelled' if cancelAutoConnect() fires. */
function waitForAuth(timeoutMs = AUTH_TIMEOUT_MS): Promise<AuthResult> {
  return new Promise((resolve) => {
    let done = false;
    let timer: ReturnType<typeof setTimeout>;
    let offCancel: () => void;
    const cleanup = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      offCancel();
      offOk();
      offFail();
    };
    const offOk = socket.on('auth_ok', () => {
      cleanup();
      resolve('ok');
    });
    const offFail = socket.on('auth_fail', () => {
      cleanup();
      resolve('fail');
    });
    offCancel = onCancel(() => {
      cleanup();
      resolve('cancelled');
    });
    timer = setTimeout(() => {
      cleanup();
      resolve('timeout');
    }, timeoutMs);
  });
}

type RaceOutcome<T> =
  | { status: 'resolved'; value: T }
  | { status: 'rejected'; error: unknown }
  | { status: 'cancelled' };

// Lets an in-flight socket.connect() be abandoned immediately on cancel,
// without touching the socket (a manual connect may own it by then).
/** Races `promise` against a cancel signal; resolves {status:'cancelled'} if cancelAutoConnect() fires first. The underlying promise is never aborted. */
function raceCancel<T>(promise: Promise<T>): Promise<RaceOutcome<T>> {
  return new Promise((resolve) => {
    let settled = false;
    let offCancel: () => void;
    const finish = (result: RaceOutcome<T>) => {
      if (settled) return;
      settled = true;
      offCancel();
      resolve(result);
    };
    offCancel = onCancel(() => finish({ status: 'cancelled' }));
    promise.then(
      (value) => finish({ status: 'resolved', value }),
      (error: unknown) => finish({ status: 'rejected', error })
    );
  });
}

/** Resolves 'done' after `ms`, or 'cancelled' if cancelAutoConnect() fires first. */
function sleep(ms: number): Promise<'done' | 'cancelled'> {
  return new Promise((resolve) => {
    let done = false;
    let offCancel: () => void;
    const cleanup = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      offCancel();
    };
    const timer = setTimeout(() => {
      cleanup();
      resolve('done');
    }, ms);
    offCancel = onCancel(() => {
      cleanup();
      resolve('cancelled');
    });
  });
}

function setAutoConnectState(
  status: 'idle' | 'connecting' | 'failed',
  device: string | null
): void {
  const store = useConnectionStore.getState();
  store.setAutoConnectStatus(status);
  store.setAutoConnectDevice(device);
}

/** Runs the one-shot auto-connect flow: no-op if already connected/connecting/authed or no paired devices; checks local-network permission, then tries each paired device (newest first) up to MAX_ATTEMPTS with exponential backoff; sets status 'connecting' → 'idle' on success or 'failed' when all attempts are exhausted. */
async function doAutoConnect(myGeneration: number): Promise<void> {
  const isCancelled = () => myGeneration !== generation;

  const initial = useConnectionStore.getState();
  if (initial.isConnected || initial.isConnecting || initial.auth !== null) return;

  const { pairedDevices } = useDeviceStore.getState();
  if (pairedDevices.length === 0) return;

  const permission = await checkLocalNetworkPermission();
  if (isCancelled()) return;

  useConnectionStore.getState().setLocalNetworkPermission(permission);
  if (permission === 'denied') {
    setAutoConnectState('failed', null);
    return;
  }

  const sortedDevices = [...pairedDevices].sort(
    (a, b) => (b.lastConnectedAt || 0) - (a.lastConnectedAt || 0)
  );
  const storedToken = localStorage.getItem('lumen-access-token') || '';
  const deviceId = localStorage.getItem('lumen-device-id') || crypto.randomUUID();

  for (const device of sortedDevices) {
    if (isCancelled()) return;

    setAutoConnectState('connecting', device.key);
    const token = device.accessToken || storedToken;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      if (isCancelled()) return;

      try {
        const outcome = await raceCancel(socket.connect(device.host, device.port));
        if (outcome.status === 'cancelled' || isCancelled()) return;
        if (outcome.status === 'rejected') throw outcome.error;

        socket.send({
          event: 'auth' as const,
          device_id: deviceId,
          access_token: token,
        });

        const result = await waitForAuth();
        if (isCancelled() || result === 'cancelled') return;

        if (result === 'ok') {
          setAutoConnectState('idle', null);
          return;
        }

        if (result === 'fail') {
          socket.disconnect();
          break;
        }
      } catch {
        if (isCancelled()) return;
        // Connection failed: retry with backoff below
      }

      if (attempt < MAX_ATTEMPTS) {
        const sleepResult = await sleep(500 * 2 ** (attempt - 1));
        if (sleepResult === 'cancelled' || isCancelled()) return;
      }
    }
  }

  if (isCancelled()) return;
  setAutoConnectState('failed', null);
}

/**
 * Starts the one-time auto-connect flow. Safe to call from any route/render:
 * subsequent calls are ignored for the rest of the app lifetime.
 */
export function startAutoConnect(): void {
  if (started || running) return;

  const store = useConnectionStore.getState();
  if (store.isConnected || store.isConnecting || store.auth !== null) return;

  const { pairedDevices } = useDeviceStore.getState();
  if (pairedDevices.length === 0) return;

  started = true;
  running = true;
  const myGeneration = generation;

  void doAutoConnect(myGeneration)
    .catch(() => {
      if (myGeneration === generation) {
        setAutoConnectState('failed', null);
      }
    })
    .finally(() => {
      running = false;
    });
}

/**
 * Cancels an in-flight auto-connect (e.g. when the user starts a manual
 * connection). The cancelled run never touches the socket again.
 */
export function cancelAutoConnect(): void {
  generation++;
  for (const listener of [...cancelListeners]) {
    listener();
  }
  if (running) {
    setAutoConnectState('idle', null);
  }
}

export function isAutoConnectRunning(): boolean {
  return running;
}
