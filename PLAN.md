# Plano de Arquitetura: PWA Remote Control do Lumen

**Versão:** 1.0 (rascunho)  
**Data:** 16/12/2026  
**Estado:** 📋 **Em validação** — aguardando aprovação antes de qualquer implementação

---

## 1. Visão Geral

Criar uma Progressive Web App (PWA) que atua como **controle remoto para o Lumen Desktop**, usando a mesma stack do projeto principal (React 19, Tailwind 4, shadcn/@base-ui, design tokens OkLCH).

### Decisão de Hosting

**O PWA será servido pelo próprio Lumen Desktop em `http://<ip>:8080`**, acessado via browser.  
Justificativa:
- QR já contém: `{ip, port, token}` — sem alterações no desktop.
- Mobile usa o mesmo padrão.
- Evita complexidade de HTTPS/túnel para conexão WebSocket.
- UI do desktop (`general-access-section.tsx`) já mostra QR + texto manual com Host/Token.

> **Nota:** O PWA **não** será uma app instalável via prompt do Chrome, mas sim uma web-app acessada via URL `http://<ip>:8080/remote` (ou similar). O manifest/service worker existentes no Lumen Desktop podem ser reaproveitados para cache de assets.

---

## 2. Stack Tecnológica

**Baseado no Lumen Desktop (`package.json` v0.5.6, pnpm 12.3.4):**

> **Decisão Fundamental: Mobile-First Design**
> 
> - Toda a UI será construída com **mobile-first** como padrão
> - Breakpoints Tailwind: `sm` (640px), `md` (768px), `lg` (1024px), `xl` (1280px)
> - Componentes otimizados para telas pequenas (touch targets mínimos de 44px)
> - Layout responsivo com `flex`, `grid`, e `space-y` para adaptar-se a diferentes tamanhos
> - Ações principais sempre visíveis (botões de play/pause no centro)
> - Scroll vertical preferido sobre tabs horizontais
> - Swipe gestures para navegação quando aplicável

| Camada | Tecnologia | Versão | Fonte |
|---|---|---|---|
| **Framework** | React 19 + Vite | React `19.2.7`, Vite `8.1.3` | Lumen Desktop |
| **Compilação** | SWC (via @vitejs/plugin-react-swc) | `4.3.1` | Lumen Desktop |
| **UI/Components** | shadcn/ui + @base-ui/react | `@base-ui/react ^1.6.0` | Reaproveitar de `lumen/src/components/ui/*` |
| **Estilos** | Tailwind 4 + `@theme inline` | `tailwindcss ^4.3.2`, `@tailwindcss/vite ^4.3.2` | Tokens OkLCH em `App.css` |
| **Rotas** | TanStack Router | `@tanstack/react-router ^1.170.17`, `@tanstack/router-plugin ^1.168.19` | Lumen Desktop |
| **Estado** | Zustand v5 | `zustand ^5.0.14` | Lumen Desktop |
| **WebSocket Client** | WebSocket nativo do browser + wrapper TypeScript | - | `ws://<ip>:8080` |
| **QR/Barcode** | BarcodeDetection API (não há QR no PWA, apenas scan) | - | Browser |
| **Tema** | next-themes | `^0.4.6` | Lumen Desktop |
| **Toasts** | sonner | `^2.0.7` | Lumen Desktop |
| **Router Plugin** | @tanstack/router-plugin | `^1.168.19` | Gera `routeTree.gen.ts` automaticamente |
| **Biome** | Biome (lint/format) | `@biomejs/biome ^2.5.2` | Lumen Desktop |
| **PWA Plugin** | vite-plugin-pwa | `^0.18.0` (ou última) | Recomendado para SW/manifest |

---

## 3. Arquitetura em Camadas

```
┌─────────────────────────────────────────────────────────────────────┐
│  UI / Shell (React Components + shadcn/@base-ui)                     │
│  ├─ views/           ← Telas de player, queue, presentation, chat   │
│  ├─ components/      ← Layout, Header, Sidebar, Dialogs             │
│  ├─ hooks/           ← useLumenSocket, useDeviceSync                │
│  └─ lib/             ← Device name detection, utils                 │
├─────────────────────────────────────────────────────────────────────┤
│  Features (Zustand Stores)                                          │
│  ├─ usePlayerStore.ts      ← player, playback, state, sync         │
│  ├─ useQueueStore.ts       ← items, shuffle, reorder, sync         │
│  ├─ usePresentationStore ← slides, blackout, wallpaper, sync        │
│  ├─ useChatStore.ts        ← messages, typing, reactions             │
│  └─ useDeviceStore.ts      ← connection, auth, device info          │
├─────────────────────────────────────────────────────────────────────┤
│  Transport Layer (WebSocket Client + Event Bus)                     │
│  ├─ lumen-socket.ts    ← Wrapper WebSocket com reconexão/timeout    │
│  ├─ types/             ← Eventos (inbound/outbound)                │
│  ├─ events/            ← Event bus pub-sub                           │
│  └─ reconnect.ts       ← Estratégia exponential backoff               │
├─────────────────────────────────────────────────────────────────────┤
│  Infra (Service Worker, Manifest, Public Assets)                     │
│  ├─ sw.ts              ← Cache de assets, offline fallback         │
│  ├─ manifest.json      ← Definições de PWA (offline-capable)       │
│  └─ icons/             ← Ícones (PNG/SVG)                           │
└─────────────────────────────────────────────────────────────────────┘
```

> **Nota:** Usaremos **app routes** (pastas dentro de `src/app/`) como no Lumen Desktop, para consistência com a estrutura de routing do TanStack Router.

---

## 4. Fluxo de Conexão (Auth & Pairing)

### 4.1 Pairing via QR (principal)

```
Desktop (Settings → Remote Access)
    ↓
Gera QR com payload: { ip: "192.168.1.100", port: 8080, token: "<uuid>" }
Token válido por 15 minutos, uso único

PWA
    ↓
Usuário escaneia QR → parse JSON
    ↓
WebSocket.connect(ws://<ip>:8080)
    ↓
Envia: { event: "register", token, device_id, device_name, device_type: "pwa", os: "web", version: "<app-version>" }
    ↓
Recebe: auth_ok { session_id, desktop_name, access_token, permissions }
```

### 4.2 Reconexão automática

Após auth_ok bem-sucedido, o access_token é armazenado em `localStorage`.  
Na próxima visita ao PWA, tenta `auth` em vez de `register`:

```
WebSocket.connect(ws://<last-ip>:8080)
    ↓
Envia: { event: "auth", device_id, access_token }
    ↓
Recebe: auth_ok (ou auth_fail → volta para tela de pairing)
```

### 4.3 Fallback manual (sem QR)

O desktop já mostra o token em texto na tela (`general-access-section.tsx:260-275`).  
A PWA pode permitir inserção manual de:
- IP do desktop
- Token (copiado/colado)

---

## 5. Sincronização de Estado

### 5.1 Eventos de sincronização (do desktop para o PWA)

| Evento | Frequência | Conteúdo |
|---|---|---|
| `player_sync` | No auth + em mudanças | Snapshot completo (media, playback.pos, duration, state, lyric) |
| `player_tick` | ~1s durante playback | `{ position, duration, is_playing, sent_at_ms }` |
| `queue_sync` | No auth + em mudanças | Snapshot da fila (`items[]` com id, media_id/url, kind) |
| `presentation_sync` | No auth + em mudanças | `{ slide_index, total_slides, blackout, wallpaper }` |

> **Importante:** `sync_request` **não é tratado pelo desktop** — os snapshots são enviados apenas em mudanças de estado. O PWA deve suportar estado inicial vazio até o primeiro sync.

### 5.2 Tratamento no PWA

```typescript
// dispatch.ts - router de eventos
socket.on('player_sync', (payload) => playerStore.applySync(payload));
socket.on('player_tick', (payload) => playerStore.applyTick(payload));
socket.on('queue_sync', (payload) => queueStore.applySync(payload));
socket.on('presentation_sync', (payload) => presentationStore.applySync(payload));
socket.on('device_updated', (payload) => deviceStore.update(payload));
```

---

## 6. Protocolo WebSocket

### 6.1 Eventos de Cliente → Servidor

#### Player Control
- `play_pause` | `stop` | `next` | `previous` | `seek` | `mute` | `set_volume` | `set_loop`
- `load_url { url }` | `load_lyric { media_id, url? }`

#### Queue Management
- `queue_add { media_id? | url? }` | `queue_remove { id }` | `queue_move { id, position }`
- `queue_jump { position }` | `queue_shuffle { enabled }` | `queue_clear`

#### Presentation
- `slide_next` | `slide_prev` | `slide_goto { index }`
- `blackout { enabled }` | `wallpaper { enabled, url? }`

#### Chat
- `chat_send { text, reply_to_id? }` | `chat_reaction { message_id, emoji }`
- `chat_typing { enabled }` | `chat_read { message_id? }`

#### Streaming (WebRTC)
- `subscribe_stream { stream_type: "preview" | "app_preview" | "main" | "mobile" }`
- `unsubscribe_stream { stream_type }`

### 6.2 Respostas & Acks

| Resposta | Quando | Conteúdo |
|---|---|---|
| `permission_denied { family: "player" \| "chat" \| ... }` | Sem permissão | - |
| `queue_op_ok { id, position }` | Sucesso | - |
| `queue_op_fail { error }` | Falha | Mensagem de erro |
| `presentation_op_ok / fail` | Operação concluída | - |

### 6.3 Códigos de Desconexão

| Código | Significado |ação do PWA |
|---|---|---|
| 4001 | Unauthorized (remote desabilitado) | Mostrar banner "Remote Access desativado no Lumen" |
| 4003 | Not registered | Voltar para tela de pairing |
| 4004 | Token inválido/expirado | Limpar credenciais, pedir novo QR |
| 4005 | Dispositivo inativo (forget) | Mostrar "Dispositivo desativado", limpar storage |

---

## 7. Tela / Páginas (UI)

### 7.1 Fluxo Principal

```
┌─────────────────┐
│  Device Selector │  ← Conexão com desktop
└────────┬────────┘
         │ auth_ok
         ▼
┌──────────────────────────────────┐
│  Main Layout (Tabs / Splitter)   │
│  ├─ Player       [active]       │
│  ├─ Queue        [condicional]  │ ← requer permissions.player
│  ├─ Presentation [condicional]  │ ← requer permissions.presentation
│  └─ Chat         [condicional]  │ ← requer permissions.chat
└──────────────────────────────────┘
```

### 7.2 Estrutura de Pastas (proposta - usando App Routes)

```
src/
├── app/                     ← App Routes (como no Lumen Desktop)
│   ├── (auth)/
│   │   └── index.tsx        ← Device selector / Pairing (rotas protegidas)
│   ├── player/
│   │   └── page.tsx         ← Controle básico de playback (mobile-first)
│   ├── queue/
│   │   └── page.tsx         ← Lista, add/remove/reorder, jump (scrollable)
│   ├── presentation/
│   │   └── page.tsx         ← Slides, blackout, wallpaper (fullscreen)
│   ├── chat/
│   │   └── page.tsx         ← Mensagens, reações, upload (bottom sheet)
│   ├── settings/
│   │   └── page.tsx         ← Nome dispositivo, tema, permissões (form scrollable)
│   └── layout.tsx           ← Root layout + Tab navigation (mobile nav bar)
├── api/
│   ├── lumen-socket.ts    ← WebSocket client + reconnect
│   └── types/
│       ├── events.ts      ← Tipos inbound/outbound
│       └── permissions.ts
├── components/
│   ├── ui/               ← shadcn components (baseUI como alternativa)
│   ├── layout/
│   │   ├── Header.tsx   ← Mobile header with logo + menu
│   │   └── Sidebar.tsx  ← Bottom nav bar (mobile) or side nav (desktop)
│   └── features/
│       └── streaming/     ← WebRTC components
├── hooks/
│   ├── useLumenSocket.ts
│   └── useDeviceSync.ts
├── lib/
│   ├── device-id.ts       ← Gerador UUID para device_id
│   ├── device-name.ts     ← Detecção automática do nome
│   └── router.ts          ← TanStack Router instance
├── stores/
│   ├── usePlayerStore.ts
│   ├── useQueueStore.ts
│   ├── usePresentationStore.ts
│   ├── useChatStore.ts
│   └── useDeviceStore.ts
├── styles/
│   └── globals.css        ← Tailwind base + tokens OkLCH
└── types/
    └── lumen.d.ts
```

**Mobile-First Design Guidelines:**

- **Breakpoints**: `sm` (640px), `md` (768px), `lg` (1024px), `xl` (1280px)
- **Touch targets**: Mínimo 44px para botões interativos
- **Navigation**: Bottom tab bar em mobile, sidebar em desktop
- **Scroll**: Preferir scroll vertical sobre horizontal
- **Forms**: campos com `mb-4` para espaçamento adequado em mobile
- **Images**: `object-cover` com `aspect-ratio` para thumbnails
- **Gestures**: swipe para navegação entre telas quando aplicável

---

## 8. Considerações Especiais

### 8.1 Local Network Access (LNA) - Chrome 145+

O PWA será servido via `http://<ip>:8080` (não HTTPS). O navegador exigirá permissão:

- **`local-network`**: Conexão para IP da LAN (`192.168.x.x`)
- **`loopback-network`**: Conexão para `127.0.0.1` (se desktop usar localhost)

**Implementação necessária:**
```typescript
// Na tela de conexão
const permission = await navigator.permissions.query({ name: 'local-network' });
if (permission.state === 'prompt') {
  // Mostrar explicação + botão "Conectar"
}
```

### 8.2 WebSocket e Mixed Content

Como o PWA é servido por HTTP (não HTTPS), **não há problema de Mixed Content** para `ws://` → `ws://` conexões na mesma origem.

### 8.3 QR Code no Browser

Usar biblioteca `html5-qrcode` ou API nativa `BarcodeDetection`:

```typescript
const code = new BarcodeDetection({ formats: ['qr_code'] });
const readings = await code.detect(videoElement);
```

### 8.4 Design Tokens (OkLCH)

Copiar de `App.css`:
```css
@theme {
  --primary: oklch(0.62 0.15 275);
  --radius: 0.625rem;
}

:root.dark {
  /* tokens sombrios */
}
```

---

## 9. Lista de Verificação Antes da Implementação

- [x] ✅ Conexão WebSocket documentada (`websocket-access-api.md`, `websocket-client-events.md`)
- [x] ✅ Chat protocol documentado (`chat-websocket-events.md`)
- [x] ✅ Design tokens e componentes UI mapeados (`App.css`, `components/ui/*`)
- [x] ✅ Stack do Lumen Desktop identificada (React 19, Vite, TS, Tailwind 4, Zustand, TanStack Router)
- [x] ✅ Mobile pairing flow analisado (`lumen-mobile/src/core/connection/manager.ts`)
- [x] ✅ LNA/CORS para PWA HTTP→WS LAN configurado
- [x] ✅ **Setup inicial concluído** - package.json, vite.config.ts, tailwind.config.ts, biome.json
- [x] ✅ **Dependências instaladas** com sucesso
- [x] ✅ **Componentes shadcn/ui básicos criados** (button, card, dialog, input, label, select, sonner)
- [x] ✅ **Estrutura de pastas criada** (src/app, src/api, src/hooks, src/lib, src/stores, src/styles, public)
- [ ] **Próxima etapa**: Implementar tela de pairing com QR code e conexão WebSocket

---

## 10. Próximos Passos Propostos

1. **Validação do usuário** — este plano precisa de aprovação.
2. **Criar repositório Git** no `remote-pwa` (ainda não é repo).
3. **Setup inicial** — `package.json`, `vite.config.ts`, `tailwind.config.ts`.
4. **Implementação por camada** — conforme checklist abaixo.

### Ordem de Implementação (por camada)

| Prioridade | Camada | Tarefas |
|---|---|---|
| 0 | Infra | `package.json`, `tsconfig.json`, `vite.config.ts`, `tailwind.config.ts`, `Biome` |
| 1 | API | `lumen-socket.ts`, tipos de eventos, `sync_request` analysis |
| 2 | Stores | `useDeviceStore.ts` (auth, pairing), `usePlayerStore.ts` básico |
| 3 | Routes | Telas de `index.tsx` (pairing) e `player/` (controle básico) |
| 4 | UI | Componentes shadcn copiados/configurados |
| 5 | Features | Queue, Presentation, Chat, Webhooks |
| 6 | PWA | `manifest.json`, `sw.ts`, instalação no desktop |

---

## 11. Múltiplos Dispositivos e WebRTC

### 11.1 Regras de Múltiplos Dispositivos (baseado no lumen-mobile)

O repo mobile já possui implementação funcional de múltiplos dispositivos. Regras principais:

| Regra | Descrição |
|---|---|
| **Salvamento** | Dispositivos pareados são salvos em `PairedDevice[]` com `desktopName`, `host`, `port`, `deviceId`, `accessToken` |
| **Seleção** | Na tela de conexão, lista dispositivos previamente pareados (chave: `desktopName`) |
| **Último usado** | Ao abrir o PWA, tenta reconectar automaticamente ao último dispositivo usado |
| **Conexão ativa única** | Apenas **uma conexão WebSocket ativa por vez** — ao conectar a outro desktop, o anterior é fechado |
| **Store local** | Em PWA, usar `localStorage` (não `expo-secure-store`, pois não existe em web) |

### 11.2 WebRTC/Screen Preview

#### Suporte a WebRTC (obrigatório para preview)

O PWA precisará de suporte WebRTC estável para:

- `subscribe_stream { stream_type: "preview" | "app_preview" | "main" | "mobile" }`
- `stream_offer` (do desktop) → `webrtc_answer` + `webrtc_ice_candidate`
- `unsubscribe_stream { stream_type }`

#### Implementação esperada

```typescript
// src/features/streaming/use-stream.ts
const pc = new RTCPeerConnection(config);

// Receber oferta do desktop
socket.on('stream_offer', async (payload) => {
  await pc.setRemoteDescription(new RTCSessionDescription(payload.offer));
  const answer = await pc.createAnswer();
  socket.send({ event: 'webrtc_answer', sdp: answer.sdp });
});

pc.onicecandidate = (event) => {
  if (event.candidate) {
    socket.send({ event: 'webrtc_ice_candidate', candidate: event.candidate });
  }
};
```

#### Permissões necessárias

- **WebRTC**: Não requer permissão explícita do usuário (não acessa câmera/mic a menos que solicite)
- **Camera/Mic**: Só se for preview em tempo real (não disponível em PWA sem HTTPS + `mediaDevices.getUserMedia`)

#### Fallback para PWA sem HTTPS

Em `http://<ip>:8080`, `getUserMedia` **pode ser bloqueado** em alguns navegadores. Alternativa:

- Usar `app_preview` (stream do app desktop, não da câmera)
- O desktop já expõe previews sem necessidade de permissão de câmera

### 11.3 Perguntas de Alinhamento Atualizadas

1. ~~**Device ID persistente**~~ ✅ **Definido**: Gerar UUID via `crypto.randomUUID()` e persistir em `localStorage`
2. ~~**Nome do dispositivo**~~ ✅ **Definido**: Auto-detectar marca/modelo do navegador (`navigator.userAgent`) como nome padrão, com campo editável em Settings
3. ~~**WebRTC Preview**~~ ✅ **Definido**: Suportar `app_preview` e `preview` (webRTC nativo browser)
4. ~~**Múltiplos desktops**~~ ✅ **Definido**: Sim, com UI de seleção + último usado = auto-conexão

---

## 12. Referências

- `docs/websocket-access-api.md` — Protocolo de servidor para cliente
- `docs/websocket-client-events.md` — Eventos que o PWA pode enviar
- `docs/chat-websocket-events.md` — Chat em tempo real
- `lumen/src/components/ui/*` — Componentes UI reutilizáveis
- `lumen/src/App.css` — Design tokens OkLCH
- `lumen-mobile/src/core/connection/manager.ts` — Implementação mobile (fonte de verdade para pairing)
- `lumen-mobile/src/core/pairing/parse-pairing-qr.ts` — Formato QR: `{ip, port, token}`
- `lumen-mobile/src/core/secure/devices.ts` — Estrutura de dispositivos pareados
- `modern-web-guidance` Local Network Access — LNA para PWA HTTP→WS
- `modern-web-guidance` HTML — BarcodeDetection API para escaneamento QR

---

## 13. Implementação do Mobile (detalhes para portar)

### 13.1 Pairing Flow (código fonte - idêntico ao mobile)

O PWA seguirá **exatamente o mesmo fluxo de conexão** do lumen-mobile:

**QR Payload** (`lumen-mobile/src/core/pairing/parse-pairing-qr.ts`):
```json
{ "ip": "192.168.1.100", "port": 8080, "token": "abc123-uuid" }
```

O desktop (`general-access-section.tsx:115-119`) já gera:
- `{ ip: localIp, port: 8080, token: registration.token }`
- Token válido 15 minutos, uso único

**Dispositivos múltiplos** (`lumen-mobile/src/core/secure/devices.ts`):
- QR mostra Host/IP + Token em texto (fallback manual)
- Mobile usa apenas QR para pairing
- PWA usará QR + fallback manual de IP/token em `routes/index.tsx`

**Device ID Generation** (`lumen-mobile/src/core/secure/devices.ts`):
```typescript
// UUID v4 gerado aleatoriamente
const deviceId = randomUuid();
```

**PairedDevice Storage**:
```typescript
type PairedDevice = {
  key: string;           // desktopName
  desktopName: string;   // nome do desktop Lumen
  nickname?: string;       // apelido editável pelo usuário (pwa-device-name)
  host: string;          // IP pode mudar
  port: number;
  deviceId: string;      // este device UUID
  deviceName: string;    // nome auto-detectado do navegador dispositivo
  accessToken: string;   // do auth_ok
  lastConnectedAt: number;
};
```

### 13.4 Nome do Dispositivo (nickname)

Na tela de **Settings** do PWA:
- Campo "Nome do dispositivo" com valor padrão `"Lumen PWA"` ou brand/modelo detectado
- Salvamento em `localStorage`
- Enviado como `device_name` no register (pode ser diferente do display name)

```typescript
function getDeviceName(): string {
  const ua = navigator.userAgent;
  const brandMatch = ua.match(/(iPhone|iPad|iPod|Android|Web)[OT]?/i) || ua.match(/(Samsung|Galaxy|Pixel|OnePlus|Xiaomi)/i);
  const brand = brandMatch?.[1]?.toLowerCase() || 'web';
  const modelMatch = ua.match(/iPhone\s(\d+)/) || ua.match(/Android\s[0-9]+;\s*(?:Linux;\s*)?(?:Mobile;|Tablet;)?\s*([^;]+)/);
  const model = modelMatch?.[1]?.split(';')[0] || 'device';
  
  // Limpar para uso como display name
  return `${brand}-${model}`.toLowerCase().replace(/[^a-z0-9-]/g, '').substring(0, 20) || 'lumen-pwa';
}

// Uso: device_name: getUserMedia ? getDeviceName() : 'lumen-pwa'
```

### 13.5 UI de Conexão Mobile (adaptado para PWA)

Em PWA (`routes/index.tsx`):
1. Lista dispositivos de `localStorage` (salvos previamente)
2. Botão "Scan QR code" → `BarcodeDetection` API → `parse-pairing-qr.ts`
3. **Campo manual de IP + token** como fallback (não há expo-camera)

> O fluxo de conexão é idêntico ao mobile: scanning → register → auth_ok → sync_request (não tratado) → store updates

---

## 14. Checklist de Implementação PWA

### Checklist de Implementação PWA

### Fase 0: Setup Inicial (concluído)

- [x] ✅ Inicializar pasta do `remote-pwa`
- [x] ✅ `npx create-vite@latest . --template react-ts`
- [x] ✅ Instalar dependências (baseado no `package.json` do Lumen):
  - React 19: `react@19.2.7 react-dom@19.2.7`
  - Vite + SWC: `vite@8.1.3 @vitejs/plugin-react-swc@4.3.1`
  - Tailwind 4: `tailwindcss@4.3.2 @tailwindcss/vite@4.3.2`
  - Zustand: `zustand@5.0.14`
  - TanStack: `@tanstack/react-router@1.170.17 @tanstack/react-query@5.102.8`
  - shadcn/@base-ui: `@base-ui/react@1.6.0`
  - PWA: `vite-plugin-pwa` (plugin oficial)
  - Outros: `sonner@2.0.7`, `next-themes@0.4.6`, `clsx`, `tailwind-merge`, `lucide-react@1.23.0`, `class-variance-authority@0.7.1`, `zod@3.23.8`, `html5-qrcode@2.3.9`
- [x] ✅ Configurar `tailwind.config.ts` com `@theme inline` e `content` apontando para `src/**/*.tsx`
- [x] ✅ Configurar `vite.config.ts` com `@vitejs/plugin-react-swc` + `@tanstack/router-plugin`
- [x] ✅ Configurar Biome (`biome.json`)
- [x] ✅ Criar estrutura de pastas (`src/app`, `src/api`, `src/hooks`, `src/lib`, `src/stores`, `src/styles`, `public`)
- [x] ✅ **Componentes shadcn/ui básicos criados** (button, card, dialog, input, label, select, sonner)
- [x] ✅ Instalar pacotes faltantes: `zod@3.23.8`, `html5-qrcode@2.3.9`, `lucide-react@1.23.0`, `class-variance-authority@0.7.1`, `tailwind-merge@3.6.0`, `clsx`
- [x] ✅ Configurar TanStack Router plugin (routesDirectory: `./src/app`)
- [x] ✅ Configurar `tsconfig.json` (path aliases para `@/` como no Lumen)
- [x] ✅ Adicionar script de `lint` e `format` no `package.json`

### Fase 1: WebSocket + Stores

- [x] ✅ Criar `src/api/lumen-socket.ts` (wrapper + reconnect) - **JÁ CRIADO**
- [x] ✅ Criar tipos `src/api/types/events.ts`, `src/api/types/permissions.ts` - **JÁ CRIADOS**
- [x] ✅ Implementar `src/stores/useDeviceStore.ts` - **JÁ CRIADO**
- [x] ✅ Implementar `src/stores/usePlayerStore.ts` básico - **JÁ CRIADO**
- [x] ✅ Criar hook `useLumenSocket.ts` com handlers de eventos - **JÁ CRIADO**
- [x] ✅ Implementar tela de pairing com QR code - **JÁ CRIADO**
- [x] ✅ Implementar tela de player em `src/app/player/`

### Fase 2: UI Shell

- [x] ✅ Componentes shadcn/ui básicos criados (button, card, dialog, input, label, select, sonner, tabs, slider, sheet, progress)
- [x] ✅ Criar layout `Header.tsx`, `Sidebar.tsx`
- [x] ✅ Criar tela de pairing em `src/app/index.tsx`
- [x] ✅ Tela de player em `src/app/player/`

### Fase 3: Features avançadas

- [ ] `useQueueStore.ts` (list, add, remove, move, shuffle)
- [ ] `usePresentationStore.ts` (slides, next/prev, blackout)
- [ ] `useChatStore.ts` (mensagens, typing, reactions)
- [ ] **WebRTC streaming** (`src/features/streaming/`)

### Fase 4: PWA Final

- [x] ✅ `public/manifest.webmanifest` configurado
- [ ] Service Worker (`src/sw.ts` ou via `vite-plugin-pwa`)
- [ ] Teste instalação no Chrome (se aplicável)

---

## 16. PWA Plugin Discussion

**Vite não tem PWA nativo** — precisa usar plugin ou implementação manual.

| Opção | Quando usar |
|---|---|
| **vite-plugin-pwa** | Recomendado — gera SW, manifest, cache automaticamente |
| **Implementação manual** | Só se quiser controle total ou evitar dependência extra |

Para o seu caso (PWA HTTP na LAN), ambas funcionam. **`vite-plugin-pwa` é mais rápido para começar**.

---

## 17. Resumo Final

| Decisão | Estado |
|---|---|
| **Hosting** | PWA servido por `http://<ip>:8080` pelo Lumen Desktop |
| **Stack** | React 19 + Vite + TS + Tailwind 4 + Zustand + TanStack Router + shadcn/@base-ui |
| **PWA Plugin** | `vite-plugin-pwa` (opcional, mas recomendado) |
| **QR/Authentication** | Escaneamento QR com fallback manual (`{ip, port, token}`) |
| **Sincronização** | Desktop empurra snapshots em mudanças; `sync_request` não implementado |
| **Múltiplos dispositivos** | Sim, com UI de seleção + último usado = auto-conexão |
| **Nome do dispositivo** | Auto-detectado via User-Agent, editável em Settings |
| **WebRTC** | Suportado via `app_preview` + `preview`; `getUserMedia` opcional |
| **LNA (Chrome 145+)** | Permissão `local-network` solicitada antes da conexão WebSocket |

---

## Status Atual

✅ **Setup Completo (Pronto para Teste)** - Todos os arquivos e dependências configurados

### Progresso Atual:

- [x] ✅ Estrutura de pastas criada (`src/app`, `src/api`, `src/hooks`, `src/lib`, `src/stores`, `src/styles`, `public`)
- [x] ✅ Dependências instaladas (React 19, Vite, Tailwind 4, Zustand, TanStack Router, shadcn/@base-ui, sonner)
- [x] ✅ Socket wrapper (`src/api/lumen-socket.ts`) com reconnection automático
- [x] ✅ Tipos WebSocket (`src/api/types/events.ts`, `src/api/types/permissions.ts`)
- [x] ✅ Stores criados: `useDeviceStore`, `usePlayerStore`, `useQueueStore`, `usePresentationStore`, `useChatStore`
- [x] ✅ Hooks criados: `useLumenSocket`, `useQRScanner`, `getDeviceName`
- [x] ✅ Componentes UI básicos (button, card, dialog, input, label, select, sonner, tabs, slider, sheet, progress)
- [x] ✅ Tela de pairing (`src/app/index.tsx`) com conexão manual e auto-conexão
- [x] ✅ Tela de player básica (`src/app/player/`)
- [x] ✅ Tela de settings (`src/app/settings/`)
- [x] ✅ Root layout com ThemeProvider (`dark` por padrão)
- [x] ✅ Manifest.webmanifest configurado
- [x] ✅ Build de produção bem-sucedido

### Próximos passos:

1. **Testar conexão** com desktop real em rede local (necessário lumendesktop rodando)
2. **Melhorar UI/UX mobile-first** - adicionar header, bottom nav, melhorar layout
3. **Configurar PWA completo** - verificar cache do service worker
4. **Adicionar WebRTC streaming** - implementar suporte a stream de tela

### Files Criados/Modificados:

- `src/api/lumen-socket.ts` - Socket wrapper com reconexão
- `src/api/types/events.ts` - Tipos de eventos WebSocket
- `src/stores/useDeviceStore.ts` - Gerenciamento de dispositivos paresados
- `src/stores/usePlayerStore.ts` - Estado do player
- `src/stores/useQueueStore.ts` - Estado da fila
- `src/stores/usePresentationStore.ts` - Estado de apresentações
- `src/stores/useChatStore.ts` - Estado do chat
- `src/hooks/useLumenSocket.ts` - Hook principal de conexão
- `src/hooks/useQRScanner.ts` - Scanner de QR code
- `src/lib/device-name.ts` - Detecção de nome do dispositivo
- `src/app/index.tsx` - Tela de pairing
- `src/app/player/page.tsx` - Tela do player
- `src/app/settings/page.tsx` - Tela de configurações
- `src/app/__root.tsx` - Root layout com ThemeProvider (dark mode)
- `src/components/ui/tabs.tsx` - Componente Tabs
- `src/components/ui/slider.tsx` - Componente Slider
- `src/components/ui/sheet.tsx` - Componente Sheet
- `src/components/ui/progress.tsx` - Componente Progress