import { useCallback, useEffect, useRef, useState } from 'react';
import { socket } from '@/api/lumen-socket';
import type {
  StreamError,
  StreamIceCandidate,
  StreamOffer,
  StreamStopped,
} from '@/api/types';
import { useConnectionStore } from '@/stores/useConnectionStore';

const STREAM_TYPE = 'app_preview' as const;

const STREAM_ERROR_MESSAGES: Record<string, string> = {
  no_permission: 'Streaming permission denied',
  invalid_stream_type: 'Invalid stream type',
  capture_not_ready: 'Screen not ready for capture on desktop',
  not_enabled: 'Streaming disabled on desktop',
  peer_not_found: 'Stream session not found',
};

/**
 * Desktop app preview (WebRTC, H264) using the app_preview stream contract.
 * 
 * Contract:
 * - `start()` → triggers WebRTC offer/answer, sets `isStreaming=true` when track is received.
 * - `stop()` → unsubscribes, cleans up peer connection, sets `isStreaming=false`.
 * - `canStream` → `true` when connected + streaming permission granted.
 * - `isStreaming` → becomes `true` after a remote track is attached.
 * - `error` → populated from `STREAM_ERROR_MESSAGES` or a generic message; reset by `start()`.
 * - Cleanup on unmount → `stop()` is called automatically.
 */
export function useAppPreviewStream() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const activeRef = useRef(false);
  const cleanupRef = useRef<() => void>(() => {});
  const [isStreaming, setIsStreaming] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isConnected = useConnectionStore((s) => s.isConnected);
  const streamingPermission = useConnectionStore((s) => s.auth?.permissions?.streaming);

  const stop = useCallback(() => {
    if (activeRef.current) {
      socket.send({ event: 'unsubscribe_stream', stream_type: STREAM_TYPE });
    }
    activeRef.current = false;
    cleanupRef.current();
    cleanupRef.current = () => {};
    setIsStreaming(false);
    setIsConnecting(false);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const start = useCallback(() => {
    if (activeRef.current) return;
    activeRef.current = true;
    setError(null);
    setIsConnecting(true);

    const pc = new RTCPeerConnection();
    pcRef.current = pc;
    const cleanups: Array<() => void> = [];

    const cleanup = () => {
      for (const off of cleanups) off();
      cleanups.length = 0;
      pc.onicecandidate = null;
      pc.ontrack = null;
      pc.close();
      if (pcRef.current === pc) pcRef.current = null;
    };
    cleanupRef.current = cleanup;

    pc.onicecandidate = (event) => {
      if (!event.candidate) return;
      socket.send({
        event: 'webrtc_ice_candidate',
        stream_type: STREAM_TYPE,
        candidate: event.candidate.toJSON(),
      });
    };

    pc.ontrack = (event) => {
      if (event.track.kind !== 'video') return;
      const stream = new MediaStream([event.track]);
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        video.muted = true;
        void video.play().catch(() => {});
      }
      setIsStreaming(true);
      setIsConnecting(false);
    };

    cleanups.push(
      socket.on('stream_offer', async (payload: StreamOffer) => {
        if (payload.stream_type !== STREAM_TYPE) return;
        try {
          await pc.setRemoteDescription({ type: 'offer', sdp: payload.sdp });
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.send({
            event: 'webrtc_answer',
            stream_type: STREAM_TYPE,
            sdp: answer.sdp ?? '',
          });
        } catch (err) {
          console.error('Failed to answer stream offer:', err);
          setError('Failed to negotiate video');
          setIsConnecting(false);
        }
      })
    );

    cleanups.push(
      socket.on('stream_ice_candidate', async (payload: StreamIceCandidate) => {
        if (payload.stream_type !== STREAM_TYPE) return;
        try {
          await pc.addIceCandidate(payload.candidate);
        } catch {
          // Ignore late/invalid candidates
        }
      })
    );

    cleanups.push(
      socket.on('stream_stopped', (payload: StreamStopped) => {
        if (payload.stream_type !== STREAM_TYPE) return;
        setIsStreaming(false);
        setIsConnecting(false);
      })
    );

    cleanups.push(
      socket.on('stream_error', (payload: StreamError) => {
        if (payload.stream_type && payload.stream_type !== STREAM_TYPE) return;
        setError(
          STREAM_ERROR_MESSAGES[payload.reason] ||
            `Erro no stream: ${payload.reason}`
        );
        setIsStreaming(false);
        setIsConnecting(false);
      })
    );

    socket.send({ event: 'subscribe_stream', stream_type: STREAM_TYPE });
  }, []);

  // Stop when connection drops
  useEffect(() => {
    if (!isConnected) {
      stop();
    }
  }, [isConnected, stop]);

  // Stop on unmount
  useEffect(() => () => stop(), [stop]);

  return {
    videoRef,
    isStreaming,
    isConnecting,
    error,
    canStream: Boolean(isConnected && streamingPermission),
    start,
    stop,
  };
}
