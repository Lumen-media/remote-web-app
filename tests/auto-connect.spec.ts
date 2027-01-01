import { expect, test } from '@playwright/test';
import { type WebSocket, WebSocketServer } from 'ws';

// ============================================================
// Mock WebSocket Server for Lumen Desktop emulation
// ============================================================

interface MockServer {
  wss: WebSocketServer;
  port: number;
  mode: 'ok' | 'fail';
  connections: number;
  receivedMessages: any[];
  setMode: (mode: 'ok' | 'fail') => void;
  reset: () => void;
  close: () => Promise<void>;
}

let mockServer: MockServer | null = null;

function createMockServer(port: number): MockServer {
  const receivedMessages: any[] = [];
  let connections = 0;
  let mode: 'ok' | 'fail' = 'ok';

  const wss = new WebSocketServer({ port });

  wss.on('connection', (ws: WebSocket) => {
    connections++;

    ws.on('message', (data: Buffer) => {
      try {
        const msg = JSON.parse(data.toString());
        receivedMessages.push(msg);

        if (msg.event === 'auth') {
          if (mode === 'ok') {
            ws.send(
              JSON.stringify({
                event: 'auth_ok',
                session_id: 's1',
                desktop_name: 'TESTDESKTOP',
                access_token: 'new-token-from-server',
                permissions: {
                  player: true,
                  queue: true,
                  presentation: true,
                  chat: true,
                  settings: true,
                },
              })
            );
          } else {
            ws.send(
              JSON.stringify({
                event: 'auth_fail',
                reason: 'token_expired',
              })
            );
          }
        }
      } catch (e) {
        console.error('[MockServer] Failed to parse message:', e);
      }
    });
  });

  return {
    wss,
    port,
    get mode() {
      return mode;
    },
    setMode: (m: 'ok' | 'fail') => {
      mode = m;
    },
    get connections() {
      return connections;
    },
    get receivedMessages() {
      return receivedMessages;
    },
    reset: () => {
      connections = 0;
      receivedMessages.length = 0;
    },
    close: () =>
      new Promise<void>((resolve) => {
        wss.close(() => resolve());
      }),
  };
}

// ============================================================
// Helper to seed localStorage before app loads
// ============================================================

async function seedStorage(page: any, port: number, withToken: boolean = true) {
  await page.addInitScript(
    ({ port, withToken }: { port: number; withToken: boolean }) => {
      // 1. Stub navigator.permissions.query to avoid 'denied' in Playwright
      Object.defineProperty(window.navigator, 'permissions', {
        value: {
          query: () => Promise.resolve({ state: 'granted' }),
        },
        writable: true,
        configurable: true,
      });

      // 2. Seed zustand persist store for paired devices (no accessToken -> forces fallback)
      const deviceKey = `127.0.0.1:${port}`;
      const zustandState = {
        state: {
          pairedDevices: [
            {
              key: deviceKey,
              desktopName: 'TESTDESKTOP',
              deviceName: 'web-device',
              host: '127.0.0.1',
              port: port,
              deviceId: 'test-device-id',
              accessToken: '', // Empty to force fallback to lumen-access-token
              lastConnectedAt: Date.now(),
            },
          ],
          selectedDevice: null,
        },
        version: 0,
      };
      localStorage.setItem('lumen-paired-devices', JSON.stringify(zustandState));

      // 3. Seed fallback access token
      if (withToken) {
        localStorage.setItem('lumen-access-token', 'test-token-123');
      }

      // 4. Also set device-id and device-name to avoid random generation
      localStorage.setItem('lumen-device-id', 'test-device-id');
      localStorage.setItem('lumen-device-name', 'Playwright Test Device');
    },
    { port, withToken }
  );
}

// ============================================================
// Test Suite
// ============================================================

test.describe('Auto-connect scenarios', () => {
  // Scenario 1: Success (mode 'ok')
  test.describe('Scenario 1: Successful auto-connect (auth_ok)', () => {
    const TEST_PORT = 9421;

    test.beforeAll(async () => {
      mockServer = createMockServer(TEST_PORT);
      mockServer.setMode('ok');
    });

    test.afterAll(async () => {
      if (mockServer) {
        await mockServer.close();
      }
    });

    test('connects successfully, uses fallback token, connects once (no StrictMode double connect)', async ({
      page,
    }) => {
      await seedStorage(page, TEST_PORT, true);
      await page.goto('/connect');

      await expect(page.locator('text=✅ Conectado ao Lumen!')).toBeVisible({ timeout: 15000 });

      expect(mockServer!.connections).toBe(1);

      const authMsg = mockServer!.receivedMessages.find((m) => m.event === 'auth');
      expect(authMsg).toBeDefined();
      expect(authMsg!.access_token).toBe('test-token-123');

      await page.waitForTimeout(5000);
      expect(mockServer!.connections).toBe(1);
    });
  });

  // Scenario 2: auth_fail
  test.describe('Scenario 2: auth_fail skips device, no retry loop', () => {
    const TEST_PORT = 9422;

    test.beforeAll(async () => {
      mockServer = createMockServer(TEST_PORT);
      mockServer.setMode('fail');
    });

    test.afterAll(async () => {
      if (mockServer) {
        await mockServer.close();
      }
    });

    test('shows amber error message, exactly 1 connection attempt, no retry loop', async ({
      page,
    }) => {
      await seedStorage(page, TEST_PORT, true);
      await page.goto('/connect');

      await expect(page.locator('text=Não foi possível reconectar automaticamente')).toBeVisible({
        timeout: 15000,
      });

      expect(mockServer!.connections).toBe(1);

      await page.waitForTimeout(5000);
      expect(mockServer!.connections).toBe(1);
    });
  });

  // Scenario 3: Server offline
  test.describe('Scenario 3: Server offline (no WebSocket server)', () => {
    const TEST_PORT = 9499; // Nothing listening on this port

    test('shows amber error after retries and gives up', async ({ page }) => {
      await seedStorage(page, TEST_PORT, true);
      await page.goto('/connect');

      await expect(page.locator('text=Não foi possível reconectar automaticamente')).toBeVisible({
        timeout: 35000,
      });

      // Stays failed; no spinner/connecting state left behind
      await page.waitForTimeout(3000);
      await expect(page.locator('text=Não foi possível reconectar automaticamente')).toBeVisible();
    });
  });

  // Scenario 4: Reload after auto-connect
  test.describe('Scenario 4: Reload triggers auto-connect again', () => {
    const TEST_PORT = 9423;

    test.beforeAll(async () => {
      mockServer = createMockServer(TEST_PORT);
      mockServer.setMode('ok');
    });

    test.afterAll(async () => {
      if (mockServer) {
        await mockServer.close();
      }
    });

    test('first load and reload both auto-connect', async ({ page }) => {
      await seedStorage(page, TEST_PORT, true);

      await page.goto('/connect');
      await expect(page.locator('text=✅ Conectado ao Lumen!')).toBeVisible({ timeout: 15000 });
      expect(mockServer!.connections).toBe(1);

      await page.reload();
      await expect(page.locator('text=✅ Conectado ao Lumen!')).toBeVisible({ timeout: 15000 });
      await expect.poll(() => mockServer!.connections).toBe(2);

      // No extra connection attempts after settling
      await page.waitForTimeout(3000);
      expect(mockServer!.connections).toBe(2);
    });
  });

  // Scenario 5: Reload on a route other than the connection screen
  test.describe('Scenario 5: Auto-connect on non-connection route', () => {
    const TEST_PORT = 9424;

    test.beforeAll(async () => {
      mockServer = createMockServer(TEST_PORT);
      mockServer.setMode('ok');
    });

    test.afterAll(async () => {
      if (mockServer) {
        await mockServer.close();
      }
    });

    test('reload on /hub auto-connects and visiting / does not reconnect', async ({ page }) => {
      await seedStorage(page, TEST_PORT, true);

      // Open directly on a non-connection route (app reload lands here)
      await page.goto('/hub');

      await expect.poll(() => mockServer!.connections, { timeout: 15000 }).toBe(1);
      await expect
        .poll(() => mockServer!.receivedMessages.some((m) => m.event === 'auth'), {
          timeout: 5000,
        })
        .toBe(true);

      // Navigate to the connection screen in-app: connection must be reused
      await page.getByRole('link', { name: 'Conexão' }).click();
      await expect(page).toHaveURL(/\/connect$/);
      await expect(page.locator('text=✅ Conectado ao Lumen!')).toBeVisible({ timeout: 5000 });

      await page.waitForTimeout(2000);
      expect(mockServer!.connections).toBe(1);
    });
  });
});
