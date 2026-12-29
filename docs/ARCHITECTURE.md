# Lumen PWA - Architecture Overview

## Core Connection Files

### 1. `src/api/lumen-socket.ts` - WebSocket Wrapper
```typescript
class LumenSocket {
  connect(host, port): Promise<void>
  disconnect(): void
  send(event: ClientEvent): void
  request(event): Promise<ServerEvent>
  on(event: string, handler): () => void
  // Properties: isConnected, host, port
}
```
- Single global instance exported as `socket`
- Event emitter pattern com `Map<string, Callback[]>`
- Auto-reconnect não implementado (gerenciado no hook)

---

### 2. `src/hooks/useLumenSocket.ts` - React Integration
```typescript
function useLumenSocket() {
  // State
  isConnected, auth, deviceInfo, error
  
  // Actions
  connect(host, port)
  disconnect()
  send(event)
  
  // Internal: configura listeners no useEffect
  // - auth_ok → salva token, device, seta isConnected=true, sync_request
  // - auth_fail → seta error, isConnected=false
  // - player_sync, player_tick, queue_sync, presentation_sync → stores
}
```

**Event Handlers registrados:**
| Evento | Handler | Ação |
|--------|---------|------|
| `auth_ok` | `handleAuthOk` | Salva token, device, `sync_request` |
| `auth_fail` | `handleAuthFail` | Error state |
| `device_updated` | - | Atualiza deviceInfo |
| `permission_denied` | - | Error state |
| `player_sync` | - | `usePlayerStore.applySync()` |
| `player_tick` | - | `usePlayerStore.applyTick()` |
| `queue_sync` | - | Atualiza queue store |
| `presentation_sync` | - | Atualiza presentation store |

---

### 3. `src/app/index.tsx` - Connection UI + Logic
```typescript
function IndexComponent() {
  // Estados: ipInput, tokenInput, connecting, permissionError
  
  // handleConnect():
  // 1. Parse IP:PORTA
  // 2. Request local-network permission
  // 3. socket.connect(host, port)
  // 4. Decide register vs auth:
  //    - isReconnection = pairedDevice exists && accessToken matches
  //    - register: token = pairing_token (QR/manual)
  //    - auth: token = access_token (saved)
  
  // connectPairedDevice(device): preenche campos + handleConnect()
  
  // QR Scanner integration
  // Paste handler for "IP:PORT/TOKEN"
}
```

---

### 4. `src/stores/useDeviceStore.ts` - Paired Devices
```typescript
interface PairedDevice {
  key: string;           // "host:port"
  desktopName: string;
  deviceName: string;
  host: string;
  port: number;
  deviceId: string;
  accessToken: string;   // access_token de longa duração
  lastConnectedAt: number;
}

// Actions:
addPairedDevice(device)
removePairedDevice(key)
updatePairedDevice(key, updates)
clearAllDevices()
// Persist: IndexedDB via zustand/middleware/persist
```

---

### 5. `src/api/types/events.ts` - Type Definitions

**Client → Server:**
```typescript
Register: { event: 'register', token, device_id, device_name, device_type, os, version }
Auth: { event: 'auth', device_id, access_token }
SyncRequest, PlayPause, Stop, Next, Previous, Seek, ...
```

**Server → Client:**
```typescript
AuthOk: { event: 'auth_ok', session_id, desktop_name, access_token, permissions }
AuthFail: { event: 'auth_fail', reason }
PlayerSync, PlayerTick, QueueSync, PresentationSync, ...
PermissionDenied, DeviceDeactivated, StreamOffer, Hello
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      IndexComponent                         │
│  (UI: IP input, Token input, Paired devices list, QR btn)  │
└──────────────────────────┬──────────────────────────────────┘
                           │ handleConnect()
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    useLumenSocket hook                      │
│  - connect(host, port) → socket.connect()                   │
│  - Decide register vs auth → socket.send()                  │
│  - Listeners: auth_ok, auth_fail, player_sync, ...          │
│  - On auth_ok: save to localStorage + DeviceStore           │
└──────────────────────────┬──────────────────────────────────┘
                           │ socket.send()
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                      LumenSocket                            │
│  - WebSocket connection management                          │
│  - Event emitter (on/off/emit)                              │
│  - JSON serialization                                       │
└──────────────────────────┬──────────────────────────────────┘
                           │ ws://IP:PORT
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                      Lumen Desktop                          │
│  - Validates register/auth                                  │
│  - Emits auth_ok / auth_fail                                │
│  - Streams: player_sync, queue_sync, presentation_sync     │
└─────────────────────────────────────────────────────────────┘
```

---

## Persistence Strategy

| Data | Storage | Key | TTL |
|------|---------|-----|-----|
| Device ID | localStorage | `lumen-device-id` | Permanent |
| Device Name | localStorage | `lumen-device-name` | Permanent |
| Access Token | localStorage | `lumen-access-token` | Until revoked |
| Paired Devices | IndexedDB (Zustand) | `paired-devices` | Permanent |

---

## Error Handling

| Cenário | Detecção | Recuperação |
|---------|----------|-------------|
| Network error | `socket.connect()` reject | Retry manual |
| `auth_fail: unauthorized` | `auth_fail` event | Remove device, novo QR |
| `auth_fail: expired` | `auth_fail` event | Remove device, novo QR |
| WS close 4001 | `onClose(4001)` | Trata como unauthorized |
| WS close 4003/4004/4005 | `onClose(code)` | Remove device, novo QR |
| Permission denied | `permission_denied` event | Toast error, disable feature |

---

## Adding New Events

1. **Define types** em `src/api/types/events.ts`:
   ```typescript
   export interface NewEvent { event: 'new_event', ... }
   ```

2. **Add to unions** em `lumen-socket.ts`:
   ```typescript
   type ServerEvent = ... | NewEvent
   type ClientEvent = ... | NewEvent
   ```

3. **Handle in hook** `useLumenSocket.ts`:
   ```typescript
   const unregisterNew = socket.on('new_event', handler);
   // cleanup: unregisterNew()
   ```

4. **Update stores** se necessário