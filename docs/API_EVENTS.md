# Lumen PWA - WebSocket Event Reference

Fontes: documentação oficial do Lumen Desktop (`docs/websocket-access-api.md`, `docs/websocket-client-events.md`, `docs/chat-websocket-events.md`, `docs/architecture/*`), **não** lumen-mobile.

---

## Conexão & Formato

- **Endpoint:** `ws://<desktop-ip>:8080` (mesma porta para interno e externo). Apenas frames de **texto JSON**; frames não-texto são ignorados. Ping/pong suportado.
- **Dois tipos de canal:**
  - **Interno** (loopback/localhost): sem auth, escopo restrito (áudio, signaling WebRTC, chat — sem queue/apresentação/register/auth/forget_device).
  - **Externo**: auth obrigatória, acesso total. O PWA **sempre usa o canal externo**.
- **Não há heartbeat de aplicação nem mecanismo de snapshot on-demand:** os pushes são **change-driven**. Reconexão = cold start (sem catch-up); cliente parado não recebe nada até a próxima mudança no desktop. **Recomendação:** UI "aguardando estado" até o primeiro snapshot; reconciliar por `id` (não índice).
- **`sync_request`**: solicita snapshot completo (`player_sync` + `queue_sync`) ao desktop. Suporte em implementação no Lumen Desktop — enquanto não implementado, o evento é ignorado silenciosamente pelo servidor (não gera resposta). Quando implementado, o servidor responde com `player_sync` e `queue_sync` apenas para a conexão solicitante, exigindo permissão `player`.
- **Envelope único JSON:** `{"event": "<nome>", ...payload}` como text frame. Eventos de queue/apresentação aceitam `request_id` opcional (qualquer tipo JSON) ecoado verbatim nos acks (`null` se omitido).

---

## Autenticação

| Event | Payload | Descrição |
|-------|---------|-----------|
| `auth_ok` | `{ session_id, desktop_name, access_token? (apenas no register), permissions {7 flags} }` | Autenticação bem-sucedida (register ou auth) |
| `auth_fail` | `{ reason }` | Falha: `not_registered`, `invalid_token`, `not_active`, `unauthorized` |

**Permissões (7 flags por device, avaliadas por evento pós-auth):**
`player`, `lyrics`, `bible` (reservada), `media` (reservada), `streaming`, `chat`, `presentation`.
- `player` cobre player + `load_url` + `metadata` + `progress` + `queue_*`.
- `lyrics` → `load_lyric`.
- `streaming` → todos eventos de signaling.
- `chat` → `chat_*`.
- `presentation` → `slide_*`/`blackout`/`wallpaper`.
- **Conexões loopback não passam pelo gate de permissão.**

---

## Player / Mídia / Letra

### Eventos cliente → servidor

| Event | Payload | Permissão | Observações |
|-------|---------|-----------|-------------|
| `play_pause` | `{}` | `player` | |
| `stop` | `{}` | `player` | |
| `next` | `{}` | `player` | |
| `previous` | `{}` | `player` | |
| `mute` | `{}` | `player` | Sem payload |
| `set_volume {value}` | `{ value: 0..100 }` | `player` | |
| `set_loop {value}` | `{ value: 0|1 }` (`!=0` = ligado) | `player` | |
| `load_url {url, value: startSeconds}` | `{ url, value: startSeconds }` | `player` | |
| `load_lyric {url}` | `{ url }` | `lyrics` | |
| `metadata {title, artist, url}` | — *emitido pelo desktop, não enviar* | — | Reservado |
| `progress {value, duration}` | — *emitido pelo desktop, não enviar* | — | Reservado; re-anchor de posição apenas via `player_tick` |
| `manual_pause` | — | — | Reservado, só log |

### Server → Cliente

| Event | Payload | Permissão p/ receber | Descrição |
|-------|---------|----------------------|-----------|
| `player_sync` | `{ media{url,title,artist,type}, playback{is_playing,position,duration,sent_at (Unix segundos)}, state{is_loop,is_muted,volume}, lyric{active,url,slide_index,total_slides}, action }` | Nenhuma (público) | Snapshot completo — primeira informação após `auth_ok` e conforme mudanças |
| `player_tick` | `{ position, duration, is_playing, sent_at_ms (Unix ms) }` | `player` | Periódico ~1s, **só durante playback**; re-anchor de posição, nunca snapshot |

---

## Queue

### Eventos cliente → servidor

| Event | Payload | Permissão | Acks | Observações |
|-------|---------|-----------|------|-------------|
| `queue_add {url|media_id, position?}` | `{ media_id?, position? }` (`media_id` vence sobre `url`; `position` = índice entre mídias, triggers não contam) | `player` | `queue_op_ok/fail` | Ack = aceito; resolução é async |
| `queue_remove {id}` | `{ id: number|string }` | `player` | `queue_op_ok/fail` | `id` número = mídia, string = trigger |
| `queue_move {id, position}` | `{ id, position }` | `player` | `queue_op_ok/fail` | |
| `queue_jump {id}` | `{ id }` | `player` | `queue_op_ok/fail` | Em trigger dispara imediatamente |
| `queue_shuffle` | `{}` | `player` | `queue_op_ok` | |
| `queue_clear` | `{}` | `player` | `queue_op_ok` | Mídias + triggers |

### Server → Cliente

| Event | Payload | Permissão p/ receber | Descrição |
|-------|---------|----------------------|-----------|
| `queue_sync` | `{ items:[{id,kind:"media"|"trigger",title,artist?,type?,is_playing,is_played,duration?,show_label?}], current_index }` | `player` | Snapshot da fila, debounce ~300ms |

---

## Apresentação

### Eventos cliente → servidor

| Event | Payload | Permissão | Acks | Observações |
|-------|---------|-----------|------|-------------|
| `slide_next` | `{}` | `presentation` | `presentation_op_ok/fail` | |
| `slide_prev` | `{}` | `presentation` | `presentation_op_ok/fail` | |
| `slide_goto {index}` | `{ index: number (0-based) }` | `presentation` | `presentation_op_ok/fail` | |
| `blackout {on}` | `{ on: boolean }` | `presentation` | `presentation_op_ok/fail` | |
| `wallpaper {on}` | `{ on: boolean }` (sem campo url; default `false`) | `presentation` | `presentation_op_ok/fail` | |

### Server → Cliente

| Event | Payload | Permissão p/ receber | Descrição |
|-------|---------|----------------------|-----------|
| `presentation_sync` | `{ kind, current_deck, slide_index, total_slides, is_black, is_wallpaper }` | `presentation` | Snapshot do estado da apresentação |

---

## Streaming / WebRTC

### Eventos cliente → servidor

| Event | Payload | Permissão | Observações |
|-------|---------|-----------|-------------|
| `subscribe_stream {stream_type}` | `{ stream_type }` | `streaming` | |
| `unsubscribe_stream {stream_type}` | `{ stream_type }` | `streaming` | |
| `webrtc_answer {stream_type, sdp}` | `{ stream_type, sdp }` | `streaming` | |
| `webrtc_ice_candidate {stream_type, candidate:{candidate, sdpMid, sdpMLineIndex}}` | — | `streaming` | *Nota: o doc oficial não lista `stream_ice_candidate` server→client; fluxo é subscribe → stream_offer → webrtc_answer + ICE do cliente* |
| `mobile_offer {sdp, video_orientation?}` | `{ sdp, video_orientation? }` | `streaming` | Mobile é o offerer (ex. transmitir câmera); implica stream_type `mobile` |

### Server → Cliente

| Event | Payload | Permissão p/ receber | Descrição |
|-------|---------|----------------------|-----------|
| `stream_offer {stream_type, sdp}` | `{ stream_type, sdp }` | `streaming` | Após `subscribe_stream` |
| `stream_stopped {stream_type}` | `{ stream_type }` | `streaming` | |
| `mobile_answer {sdp}` | `{ sdp }` | `streaming` | Fluxo mobile-offer |
| `stream_error {stream_type, reason}` | `{ stream_type, reason: no_permission|not_enabled|capture_not_ready|invalid_stream_type|... }` | `streaming` | |

---

## Chat

### Eventos cliente → servidor

| Event | Payload | Permissão | Observações |
|-------|---------|-----------|-------------|
| `chat_send {text ≤4000 bytes, reply_to_id?}` | `{ text, reply_to_id? }` | `chat` (requer `ChatConfig.enabled` global) | |
| `chat_file_send {file_name, data base64 ≤25MB, text?, reply_to_id?}` | `{ file_name, data (base64), text?, reply_to_id? }` | `chat` | Extensões bloqueadas: `.exe .bat .cmd .com .msi .scr .pif .ps1 .vbs .js .hta .cpl .lnk .inf .reg` |
| `chat_reaction {message_id, emoji}` | `{ message_id, emoji }` (toggle) | `chat` | |
| `chat_typing {is_typing}` | `{ is_typing }` | `chat` | Efêmero |
| `chat_history {limit?}` | `{ limit? }` | `chat` | Só ao solicitante |
| `chat_read {last_read_id}` | `{ last_read_id }` | `chat` | |

### Server → Cliente

| Event | Payload | Permissão p/ receber | Descrição |
|-------|---------|----------------------|-----------|
| `chat_message {message:{id, sender_id, sender_type:"operator"|"device", sender_name, text, ts (Unix s), file{file_name,file_path,file_size,file_url(HTTP)}, reactions[], reply_to}}` | — | Público (eco p/ o remetente) | |
| `chat_reaction {message_id, emoji, sender_id, reaction|null}` | — | — | |
| `chat_typing {sender_id, sender_name, is_typing}` | — | Efêmero | |
| `chat_deleted {message_id}` | — | — | |
| `chat_read {device_id, last_read_id}` | — | — | |
| `chat_history {messages[] ascendente}` | — | Só ao solicitante | |
| `chat_error {reason: disabled|empty_message|message_too_long|file_too_large|invalid_file|file_save_error|blocked_file_type|no_permission|missing_message_id|missing_emoji|message_not_found}` | — | — | |

---

## Permissões por Evento

| Evento | Permissão necessária |
|--------|---------------------|
| `play_pause`, `stop`, `next`, `previous`, `mute`, `set_volume`, `set_loop`, `load_url` | `player` |
| `queue_add`, `queue_remove`, `queue_move`, `queue_jump`, `queue_shuffle`, `queue_clear` | `player` |
| `load_lyric` | `lyrics` |
| `subscribe_stream`, `unsubscribe_stream`, `webrtc_answer`, `webrtc_ice_candidate`, `mobile_offer`, `stream_offer`, `stream_stopped`, `stream_error` | `streaming` |
| `slide_next`, `slide_prev`, `slide_goto`, `blackout`, `wallpaper` | `presentation` |
| `chat_send`, `chat_file_send`, `chat_history`, `chat_reaction`, `chat_typing`, `chat_read` | `chat` |

Eventos sem permissão exigida: `register`, `auth`, `forget_device` (pré-auth/pós-auth de device), `sync_request` (suportado quando desktop implementar; atualmente ignorado silenciosamente). ⚠️ `chat_typing` e `chat_read` **exigem** `chat` (a permissão `chat` cobre todos os `chat_*`).

---

## Caveats Conhecidos

- `sync_request` suportado em Lumen Desktop (envia `player_sync` e `queue_sync` ao solicitante, requer permissão `player`); antes da implementação, o evento era ignorado silenciosamente.
- ⚠️ Bases de tempo inconsistentes: `player_sync.playback.sent_at` em **segundos** vs `player_tick.sent_at_ms` em **ms**.
- ⚠️ Token de pareamento expira em ~15 min (docs oficiais; o doc antigo dizia 14 min — usar 15 min).
- `bible`/`media` reservadas; `manual_pause` reservado.
- Evento `hello` (handshake) listado no doc antigo **NÃO existe** na doc oficial — removido.
- Media History (REST) e Store/Presentation Engine são planos sem implementação — não usar.
- Eventos desconhecidos são silenciosamente ignorados.

---

## Divergências conhecidas entre esta doc e a implementação atual em src/

- `useLumenSocket` envia `sync_request` após `auth_ok` quando tem permissão `player` (e `chat_history` quando tem permissão `chat`).
- Tipos em `src/api/types/events.ts` podem refletir payloads antigos (ex.: `seek {position}`, volume 0–1, permissões `queue`/`settings`) — precisarão de ajuste em tarefa de código futura (fora do escopo desta doc).
- `player_sync.playback.sent_at` (segundos) vs `player_tick.sent_at_ms` (ms) — cuidado ao calcular drift/latência.
