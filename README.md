# Lumen PWA Remote

Progressive Web App para controle remoto do **Lumen Desktop** via WebSocket.

## Stack

- **React 19** + **TypeScript** + **Vite**
- **TanStack Router** (file-based routing)
- **Zustand** (state + persistência)
- **Tailwind CSS 4** + **shadcn/ui** + **@base-ui**
- **html5-qrcode** (scanner de QR)
- **WebRTC** (stream de preview)

---

## Conexão e Autenticação

> **Detalhado em:** [docs/CONNECTION_FLOW.md](docs/CONNECTION_FLOW.md)

### Fluxo Resumido

```
1. Usuário escaneia QR code OU digita IP:PORTA + Token
         │
         ▼
2. PWA conecta ws://IP:PORTA
         │
         ▼
3. Primeira vez? → envia REGISTER com pairing_token
   Reconexão?    → envia AUTH com access_token salvo
         │
         ▼
4. Servidor responde:
   - auth_ok { access_token, permissions, desktop_name, session_id }
   - auth_fail { reason } → remove device, volta para login
         │
         ▼
5. Salva access_token no localStorage + device no Zustand
         │
         ▼
6. Envia sync_request → recebe player_sync, queue_sync, presentation_sync
```

### Formatos de Entrada

| Método | Formato | Exemplo |
|--------|---------|---------|
| **QR Code** | JSON `{ip, port, token}` | `{"ip":"192.168.1.100","port":8080,"token":"abc123"}` |
| **Copy-Paste** | `IP:PORTA/TOKEN` | `192.168.1.100:8080/abc123` |
| **Manual** | Dois campos: IP:PORTA + Token | `192.168.1.100:8080` + `abc123` |

---

## Estrutura do Projeto

```
src/
├── app/                    # TanStack Router routes
│   ├── __root.tsx         # Layout principal + ThemeProvider
│   ├── index.tsx          # Tela de conexão + devices pareados
│   ├── player.tsx         # Controle de player
│   ├── queue.tsx          # Fila de reprodução
│   ├── presentation.tsx   # Controle de slides
│   └── chat.tsx           # Chat
├── api/
│   ├── lumen-socket.ts    # WebSocket wrapper (LumenSocket class)
│   └── types/
│       ├── events.ts      # Tipos de eventos WS (Server/Client)
│       └── permissions.ts # Permissions types
├── hooks/
│   ├── useLumenSocket.ts  # Hook principal - handlers de eventos WS
│   └── useQRScanner.ts    # Scanner QR code (html5-qrcode)
├── stores/
│   ├── useDeviceStore.ts  # Paired devices (persistido)
│   ├── usePlayerStore.ts  # Player state
│   ├── useQueueStore.ts   # Queue state
│   ├── usePresentationStore.ts
│   └── useChatStore.ts
├── components/
│   ├── ui/                # shadcn/ui components
│   └── layout/            # BottomNav, etc.
└── lib/
    └── device-name.ts     # Gera nome amigável do device
```

---

## Desenvolvimento

```bash
# Instalar dependências
pnpm install

# Dev server
pnpm dev

# Build produção
pnpm build

# Preview build
pnpm preview

# Lint
pnpm lint
```

---

## Deploy (PWA)

O build gera em `dist/` - servir via HTTPS (requisito PWA):

```bash
pnpm build
# Servir dist/ com nginx, Vercel, Netlify, etc.
```

**Requisitos PWA:**
- HTTPS (ou localhost)
- `manifest.webmanifest` + service worker (Vite PWA plugin configurado)
- Icons em `public/icons/`

---

## Referência de Eventos WebSocket

> **Completo em:** [docs/API_EVENTS.md](docs/API_EVENTS.md)

### Server → Client principais
- `auth_ok` / `auth_fail` / `permission_denied`
- `player_sync` / `player_tick`
- `queue_sync` / `queue_op_ok` / `queue_op_fail`
- `presentation_sync` / `presentation_op_ok` / `presentation_op_fail`
- `chat_message` / `chat_history` / `chat_reaction` / `chat_typing`
- `stream_offer` / `stream_ice_candidate` (WebRTC)

### Client → Server principais
- `register` / `auth` / `forget_device` / `sync_request`
- `play_pause` / `stop` / `next` / `previous` / `seek` / `set_volume`
- `queue_add` / `queue_remove` / `queue_move` / `queue_jump`
- `slide_next` / `slide_prev` / `slide_goto` / `blackout` / `wallpaper`
- `chat_send` / `chat_reaction` / `chat_typing` / `chat_read`
- `subscribe_stream` / `webrtc_answer` / `webrtc_ice_candidate`

---

## Persistência

| Armazenamento | Conteúdo | Sobrevive a reload |
|---------------|----------|-------------------|
| `localStorage` | `lumen-device-id`, `lumen-device-name`, `lumen-access-token` | ✅ |
| `IndexedDB` (Zustand persist) | `pairedDevices[]` com accessToken | ✅ |

---

## Troubleshooting

### "Permissão de rede local negada"
- Browser bloqueia `ws://` em rede local
- Chrome: `chrome://flags/#enable-local-network-access` → Enabled
- Ou usar HTTPS + WSS no desktop

### Token expira (14 min)
- Pairing token do QR code expira rápido
- Gerar novo QR no Lumen Desktop
- Access_token salvo não expira (até revogar)

### Reconexão falha com `auth_fail: unauthorized`
- Access_token foi revogado no desktop
- PWA remove device automaticamente
- Escanear QR novamente

---

## Baseado em

- **lumen-mobile** (React Native) - implementação de referência
- `src/core/connection/manager.ts` - fluxo register/auth/reconnect
- `src/core/protocol/index.ts` - tipos de eventos e close codes
- Docs do Lumen Desktop: `websocket-access-api.md`, `chat-websocket-events.md`