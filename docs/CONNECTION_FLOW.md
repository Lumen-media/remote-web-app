# Lumen PWA - Connection & Authentication Flow

Fontes: documentação oficial do Lumen Desktop (`docs/websocket-access-api.md`, `docs/websocket-client-events.md`, `docs/chat-websocket-events.md`, `docs/architecture/*`), **não** lumen-mobile.

---

## Visão Geral

O Lumen Desktop expõe um WebSocket em `ws://<IP>:<PORTA>` que aceita dois tipos de autenticação:

- **Interno** (loopback/localhost): sem auth, escopo restrito (áudio, signaling WebRTC, chat — sem queue/apresentação/register/auth/forget_device).
- **Externo**: auth obrigatória, acesso total. O PWA **sempre usa o canal externo**.

| Tipo | Quando usar | Token enviado | Resposta esperada |
|------|-------------|---------------|-------------------|
| **Register** | Primeira conexão (QR code ou digitação manual) | `pairing_token` (curta duração ~15 min) | `auth_ok` com `access_token` de longa duração |
| **Auth** | Reconexões (dispositivo já pareado) | `access_token` (salvo do `auth_ok` anterior) | `auth_ok` ou `auth_fail` |

---

## Fluxo Completo

### 1. Primeira Conexão (Register)

```
┌─────────────┐     ws://IP:PORTA      ┌──────────────────┐
│   PWA       │ ─────────────────────► │  Lumen Desktop   │
│             │ ◄───────────────────── │                  │
│  register { │     auth_ok {          │  Valida pairing  │
│   token:    │       access_token,    │  token, gera     │
│   "xyz123", │       session_id,      │  access_token    │
│   device_id,│       desktop_name,    │  de longa duração│
│   ...       │       permissions }    │                  │
└─────────────┘                        └──────────────────┘
        │
        ▼
Salva no localStorage:
- lumen-access-token = "access_token_do_auth_ok"
- lumen-device-id
- lumen-device-name

Salva no Zustand (pairedDevices):
- key: "IP:PORTA"
- accessToken: "access_token_do_auth_ok"
- deviceId, desktopName, host, port
```

**Payload `register` enviado pelo PWA:**

```json
{
  "event": "register",
  "token": "d6337fc2-3e62-4074-8a6c-456fd71d4436",
  "device_id": "3bb055db-ed7f-44eb-9d6c-032d62f9ff4a",
  "device_name": "Chrome on Windows",
  "device_type": "pwa",
  "os": "web",
  "version": "1.0.0"
}
```

**Resposta `auth_ok` do servidor:**

```json
{
  "event": "auth_ok",
  "session_id": "sess_abc123",
  "desktop_name": "Lumen Desktop - Sala",
  "access_token": "54cb525d-609a-4974-9fe5-66e20e371b08",
  "permissions": {
    "player": true,
    "lyrics": true,
    "bible": false,
    "media": false,
    "streaming": true,
    "chat": true,
    "presentation": true
  }
}
```

---

### 2. Reconexão (Auth)

```
┌─────────────┐     ws://IP:PORTA      ┌──────────────────┐
│   PWA       │ ─────────────────────► │  Lumen Desktop   │
│             │ ◄───────────────────── │                  │
│  auth {     │     auth_ok {          │  Valida          │
│   device_id,│       access_token,    │  access_token    │
│   access_   │       session_id,      │  (pode ser o     │
│   token:    │       desktop_name,    │  mesmo ou novo)  │
│   "long..." │       permissions }    │                  │
└─────────────┘                        └──────────────────┘
```

**Payload `auth` enviado pelo PWA:**

```json
{
  "event": "auth",
  "device_id": "3bb055db-ed7f-44eb-9d6c-032d62f9ff4a",
  "access_token": "54cb525d-609a-4974-9fe5-66e20e371b08"
}
```

---

### 3. Falha de Autenticação

Se o `access_token` expirou ou foi revogado:

```json
{
  "event": "auth_fail",
  "reason": "unauthorized"  // ou "invalid_token", "not_active"
}
```

**Ação do PWA:** Remover dispositivo do store, limpar `lumen-access-token`, voltar para tela de conexão.

---

## Códigos de Fechamento WebSocket

| Código | Significado | Ação |
|--------|-------------|------|
| `4001` | Não autorizado / remote off (`remote_enabled=false` derruba sessões externas existentes e bloqueia novas com 4001) | Tentar novamente após QR ou verificar se o desktop está ativo |
| `4003` | Não registrado | Device não pareado → fazer register |
| `4004` | Token inválido | Token malformado ou expirado → fazer novo register ou auth |
| `4005` | Device inativo | Sessão inativa no desktop |

---

## Persistência (localStorage + Zustand)

### localStorage (sobrevive a reload)

```typescript
// Chaves usadas
lumen-device-id        // UUID único do dispositivo PWA
lumen-device-name      // Nome amigável (ex: "Chrome on Windows")
lumen-access-token     // Token de longa duração do último auth_ok
```

### Zustand Store (pairedDevices)

```typescript
interface PairedDevice {
  key: string;           // "192.168.1.100:8080"
  desktopName: string;   // "Lumen Desktop - Sala"
  deviceName: string;    // "Chrome on Windows"
  host: string;          // "192.168.1.100"
  port: number;          // 8080
  deviceId: string;      // UUID
  accessToken: string;   // access_token de longa duração
  lastConnectedAt: number;
}
```

---

## Detecção Inteligente: Register vs Auth

O PWA decide automaticamente qual fluxo usar:

```typescript
const deviceKey = `${host}:${port}`;
const pairedDevice = useDeviceStore.getState().pairedDevices.find(d => d.key === deviceKey);
const isReconnection = pairedDevice && pairedDevice.accessToken === tokenInput;

if (isReconnection) {
  // Usuário clicou em dispositivo pareado → usa auth
  socket.send({ event: 'auth', device_id, access_token: tokenInput });
} else {
  // Usuário digitou IP+token manual ou scanou QR → usa register
  socket.send({ event: 'register', token: tokenInput, device_id, ... });
}
```

---

## QR Code Format

O Lumen Desktop gera QR code com JSON:

```json
{
  "ip": "192.168.250.239",
  "port": 8080,
  "token": "d6337fc2-3e62-4074-8a6c-456fd71d4436"
}
```

O PWA preenche automaticamente:
- Campo IP: `192.168.250.239:8080`
- Campo Token: `d6337fc2-3e62-4074-8a6c-456fd71d4436`

---

## Copy-Paste Format (Lumen Desktop)

O botão "Copiar" no Lumen Desktop produz:

```
192.168.250.239:8080/d6337fc2-3e62-4074-8a6c-456fd71d4436
```

O PWA detecta o formato `IP:PORTA/TOKEN` no paste e preenche os dois campos.

---

## Pós-Autenticação

Após receber `auth_ok`, o PWA envia eventos de sincronização baseados nas permissões:

- `chat_history` (até 100 mensagens) — quando tem permissão `chat`

O desktop (a21daff+) faz **catch-up push automático** após `auth_ok` bem-sucedido, enviando para todos os clientes externos conectados, filtrado por permissão `player`:

- `player_sync` — mídia atual, posição, estado (snapshot completo)
- `player_tick` — re-anchor de posição (somente se tocando)
- `queue_sync` — fila de reprodução (snapshot completo)

`presentation_sync` **NÃO** é incluído no catch-up — só muda por mudança de estado da apresentação.

O `sync_request` é **legado e ignorado** pelo desktop atual (que não o trata como comando separado); o cliente não envia mais esse evento. O handler de sync (`handleSyncEvents`) cobre `player_sync`, `queue_sync`, `player_tick` e `permission_denied`.

**Nota:** O `sync_request` era inofensivo enviado a desktops que não implementavam o evento (ignorado silenciosamente); agora o catch-up é automático.

---

## Auto-Connect on Page Reload

Ao recarregar a página ou fechar/abrir o app, o PWA **auto-conecta** com o último dispositivo pareado, seguindo o mesmo padrão do lumen-mobile:

### Implementação em `useAutoConnect.ts`

```typescript
// Hook useAutoConnect.ts
useEffect(() => {
  if (pairedDevices.length === 0) return;
  
  // Get the most recently connected device (sorted by lastConnectedAt desc)
  const lastDevice = [...pairedDevices].sort((a, b) => 
    (b.lastConnectedAt || 0) - (a.lastConnectedAt || 0)
  )[0];
  
  if (!lastDevice) return;
  
  // Check permission first
  const permission = await checkLocalNetworkPermission();
  if (permission === 'denied') return;
  
  // Connect WebSocket
  await socket.connect(lastDevice.host, lastDevice.port);
  socket.send({
    event: 'auth',
    device_id: storedDeviceId,
    access_token: lastDevice.accessToken,
  });
}, [pairedDevices.length]);
```

### Fluxo de Auto-Connect

```
Page Load
      │
      ▼
Check pairedDevices array
      │
      ├── Empty → Show login/connection UI
      │
      └── Has devices → Get lastDevice (by lastConnectedAt)
                        │
                        ▼
                     Check local-network permission
                        │
                        ▼
                  Connect WebSocket
                        │
                        ▼
                  Send auth (not register!)
                        │
                        ▼
                  Server: auth_ok → Connected
                        │
                        ▼
                  UI: Shows "✅ Conectado ao Lumen!"
```

**Nota:** O `auth` (não `register`) é usado para reconexões porque o device já está pareado e tem um `accessToken` válido.

---

## Referência

Este fluxo foi baseado na documentação oficial do Lumen Desktop, não em lumen-mobile.
