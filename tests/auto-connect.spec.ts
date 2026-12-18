import { test, expect } from '@playwright/test';
import { WebSocketServer, WebSocket } from 'ws';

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
    console.log(`[MockServer] New connection (total: ${connections})`);

    ws.on('message', (data: Buffer) => {
      try {
        const msg = JSON.parse(data.toString());
        receivedMessages.push(msg);
        console.log(`[MockServer] Received:`, msg);

        if (msg.event === 'auth') {
          if (mode === 'ok') {
            ws.send(JSON.stringify({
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
            }));
          } else {
            ws.send(JSON.stringify({
              event: 'auth_fail',
              reason: 'token_expired',
            }));
          }
        }
      } catch (e) {
        console.error('[MockServer] Failed to parse message:', e);
      }
    });

    ws.on('close', () => {
      console.log('[MockServer] Connection closed');
    });
  });

  return {
    wss,
    port,
    get mode() { return mode; },
    setMode: (m: 'ok' | 'fail') => { mode = m; },
    get connections() { return connections; },
    get receivedMessages() { return receivedMessages; },
    reset: () => {
      connections = 0;
      receivedMessages.length = 0;
    },
    close: () => new Promise<void>((resolve) => {
      wss.close(() => resolve());
    }),
  };
}

// ============================================================
// Helper to seed localStorage before app loads
// ============================================================

async function seedStorage(page: any, port: number, withToken: boolean = true) {
  await page.addInitScript(({ port, withToken }: { port: number; withToken: boolean }) => {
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
        pairedDevices: [{
          key: deviceKey,
          desktopName: 'TESTDESKTOP',
          deviceName: 'web-device',
          host: '127.0.0.1',
          port: port,
          deviceId: 'test-device-id',
          accessToken: '', // Empty to force fallback to lumen-access-token
          lastConnectedAt: Date.now(),
        }],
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
  }, { port, withToken });
}

// ============================================================
// Test Suite
// ============================================================

test.describe('Auto-connect scenarios', () => {
  // Scenario 1: Success (mode 'ok')
  test.describe('Scenario 1: Successful auto-connect (auth_ok)', () => {
    const TEST_PORT = 9421;
    let consoleLogs: string[] = [];

    test.beforeAll(async () => {
      mockServer = createMockServer(TEST_PORT);
      mockServer.setMode('ok');
    });

    test.afterAll(async () => {
      if (mockServer) {
        await mockServer.close();
      }
    });

    test('connects successfully, shows green banner, uses fallback token, no retry loop', async ({ page }) => {
      consoleLogs = [];
      page.on('console', (msg) => {
        if (msg.text().includes('[AutoConnect]')) {
          consoleLogs.push(msg.text());
        }
      });

      await seedStorage(page, TEST_PORT, true);
      await page.goto('/');

      // Wait for connection - banner should appear
      await expect(page.locator('text=✅ Conectado ao Lumen!')).toBeVisible({ timeout: 15000 });

      // Verify server received exactly 1 connection
      expect(mockServer!.connections).toBe(1);

      // Verify the auth message used fallback token
      const authMsg = mockServer!.receivedMessages.find(m => m.event === 'auth');
      expect(authMsg).toBeDefined();
      expect(authMsg!.access_token).toBe('test-token-123');

      // Verify [AutoConnect] starting appears exactly once
      const startingLogs = consoleLogs.filter(l => l.includes('[AutoConnect] starting'));
      expect(startingLogs.length).toBe(1);

      // Wait 5s and verify no new connections (no retry loop)
      await page.waitForTimeout(5000);
      expect(mockServer!.connections).toBe(1);

      console.log('[Test] Console logs captured:', consoleLogs);
    });
  });

  // Scenario 2: auth_fail
  test.describe('Scenario 2: auth_fail skips device, no retry loop', () => {
    const TEST_PORT = 9422;
    let consoleLogs: string[] = [];

    test.beforeAll(async () => {
      mockServer = createMockServer(TEST_PORT);
      mockServer.setMode('fail');
    });

    test.afterAll(async () => {
      if (mockServer) {
        await mockServer.close();
      }
    });

    test('shows amber error message, exactly 1 connection attempt, no retry loop', async ({ page }) => {
      consoleLogs = [];
      page.on('console', (msg) => {
        if (msg.text().includes('[AutoConnect]')) {
          consoleLogs.push(msg.text());
        }
      });

      await seedStorage(page, TEST_PORT, true);
      await page.goto('/');

      // Wait for failure message
      await expect(page.locator('text=Não foi possível reconectar automaticamente')).toBeVisible({ timeout: 15000 });

      // Verify server received exactly 1 connection
      expect(mockServer!.connections).toBe(1);

      // Verify auth_fail log present
      const authFailLogs = consoleLogs.filter(l => l.includes('auth_fail for'));
      expect(authFailLogs.length).toBeGreaterThan(0);

      // Wait 5s and verify no new connections
      await page.waitForTimeout(5000);
      expect(mockServer!.connections).toBe(1);

      console.log('[Test] Console logs captured:', consoleLogs);
    });
  });

  // Scenario 3: Server offline
  test.describe('Scenario 3: Server offline (no WebSocket server)', () => {
    const TEST_PORT = 9499; // Nothing listening on this port
    let consoleLogs: string[] = [];

    test.beforeAll(async () => {
      // No mock server - port 9499 should have nothing listening
    });

    test('shows amber error, max 5 attempts, gives up completely', async ({ page }) => {
      consoleLogs = [];
      page.on('console', (msg) => {
        if (msg.text().includes('[AutoConnect]')) {
          consoleLogs.push(msg.text());
        }
      });

      await seedStorage(page, TEST_PORT, true);
      await page.goto('/');

      // Wait for failure message (takes longer due to retries + timeouts)
      await expect(page.locator('text=Não foi possível reconectar automaticamente')).toBeVisible({ timeout: 35000 });

      // Verify logs: attempt 5/5 present, attempt 6/5 absent
      const attempt5Logs = consoleLogs.filter(l => l.includes('attempt 5/5'));
      expect(attempt5Logs.length).toBeGreaterThan(0);

      const attempt6Logs = consoleLogs.filter(l => l.includes('attempt 6/5'));
      expect(attempt6Logs.length).toBe(0);

      // Verify [AutoConnect] starting appears exactly once
      const startingLogs = consoleLogs.filter(l => l.includes('[AutoConnect] starting'));
      expect(startingLogs.length).toBe(1);

      // Wait 8s after failure and verify no new AutoConnect logs
      const logCountBefore = consoleLogs.length;
      await page.waitForTimeout(8000);
      const newAutoConnectLogs = consoleLogs.filter(l => l.includes('[AutoConnect]')).length - logCountBefore;
      expect(newAutoConnectLogs).toBe(0);

      console.log('[Test] Console logs captured:', consoleLogs);
    });
  });

  // Scenario 4: Reload after manual connect resets manualConnectRef
  test.describe('Scenario 4: Reload after manual connect', () => {
    const TEST_PORT = 9423;
    let consoleLogs: string[] = [];

    test.beforeAll(async () => {
      mockServer = createMockServer(TEST_PORT);
      mockServer.setMode('ok');
    });

    test.afterAll(async () => {
      if (mockServer) {
        await mockServer.close();
      }
    });

    test('reload allows auto-connect to run again', async ({ page }) => {
      consoleLogs = [];
      page.on('console', (msg) => {
        if (msg.text().includes('[AutoConnect]')) {
          consoleLogs.push(msg.text());
        }
      });

      // Seed with a device that has empty accessToken (forces fallback)
      await seedStorage(page, TEST_PORT, true);
      
      // First load - should auto-connect
      await page.goto('/');
      await expect(page.locator('text=✅ Conectado ao Lumen!')).toBeVisible({ timeout: 15000 });
      
      expect(mockServer!.connections).toBe(1);
      
      // Reload the page
      await page.reload();
      
      // After reload, auto-connect should run again (not blocked by manualConnectRef)
      // Wait a bit for auto-connect to potentially run
      await page.waitForTimeout(1000);
      
      // Check console for 'starting' message - should appear at least once after reload
      const startingAfterReload = consoleLogs.filter(l => l.includes('[AutoConnect] starting'));
      
      // After reload, there should be at least 2 'starting' messages (one for each load)
      expect(startingAfterReload.length).toBeGreaterThanOrEqual(2);

      console.log('[Test] Console logs after reload:', consoleLogs);
    });
  });
});