/**
 * Audio pipeline warm-up utility (matching basicenglish.school architecture)
 *
 * Browsers (especially Chromium on Windows and WebKit on macOS/iOS) put audio
 * sub-systems into a suspended state until the first user interaction.
 * When the first sound is triggered, waking the hardware AudioContext and
 * spinning up the decoder pipeline causes a 1-2 second hang.
 *
 * This utility:
 * 1. Warms up the AudioContext on the very first user click/tap anywhere.
 * 2. Unlocks iOS audioSession for playback.
 * 3. Provides shared audio playback with immediate zero-latency execution.
 */

// 48-byte silent 1-sample PCM WAV used to prime HTMLMediaElement via blob: URL (CSP-safe under media-src 'self' blob:)
const SILENT_WAV_BYTES = new Uint8Array([
  82, 73, 70, 70, 40, 0, 0, 0, 87, 65, 86, 69,
  102, 109, 116, 32, 18, 0, 0, 0, 1, 0, 1, 0,
  68, 172, 0, 0, 136, 88, 1, 0, 2, 0, 16, 0,
  0, 0, 100, 97, 116, 97, 2, 0, 0, 0, 1, 0,
]);

let isAudioWarmedUp = false;

export const warmUpAudioContext = (): void => {
  if (typeof window === 'undefined' || isAudioWarmedUp) return;

  try {
    // 1. AudioSession for mobile Safari/WebKit
    if ('audioSession' in navigator && (navigator as any).audioSession) {
      (navigator as any).audioSession.type = 'playback';
    }

    // 2. Resume suspended AudioContext with a 1-sample silent buffer
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
      } catch {
        // Silent catch for autoplay restrictions
      }
    }

    // 3. Primes the HTML5 Audio (HTMLMediaElement) pipeline
    // Chromium and WebKit browsers maintain separate audio graphs for WebAudio and HTMLMediaElement.
    // Playing a tiny silent 1-sample WAV via a blob: URL primes the hardware media sink and decoder thread
    // while complying with strict CSP media-src 'self' blob: (no data: media URI).
    if (
      (typeof navigator === 'undefined' || !navigator.userAgent.includes('jsdom')) &&
      typeof Blob !== 'undefined' &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      let objectUrl: string | null = null;
      let revoked = false;
      const cleanup = () => {
        if (revoked || !objectUrl) return;
        revoked = true;
        try {
          if (typeof URL.revokeObjectURL === 'function') {
            URL.revokeObjectURL(objectUrl);
          }
        } catch {
          // Ignore revoke errors
        }
      };
      try {
        const silentBlob = new Blob([SILENT_WAV_BYTES], { type: 'audio/wav' });
        objectUrl = URL.createObjectURL(silentBlob);
        const silentAudio = new Audio(objectUrl);
        silentAudio.volume = 0.01;
        silentAudio.addEventListener?.('ended', cleanup, { once: true });
        silentAudio.addEventListener?.('error', cleanup, { once: true });
        const playPromise = silentAudio.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            cleanup();
          });
        }
      } catch {
        cleanup();
        // Ignore autoplay restrictions
      }
    }

    isAudioWarmedUp = true;
  } catch {
    // Ignore environments without Web Audio support
  }
};

// Global single-shot listeners so the first movement, tap, or touch instantly unfreezes the audio hardware
if (typeof window !== 'undefined') {
  const handleFirstInteraction = () => {
    warmUpAudioContext();
    window.removeEventListener('pointerdown', handleFirstInteraction, true);
    window.removeEventListener('pointermove', handleFirstInteraction, true);
    window.removeEventListener('touchstart', handleFirstInteraction, true);
    window.removeEventListener('keydown', handleFirstInteraction, true);
  };

  window.addEventListener('pointerdown', handleFirstInteraction, { capture: true, once: true });
  window.addEventListener('pointermove', handleFirstInteraction, { capture: true, once: true });
  window.addEventListener('touchstart', handleFirstInteraction, { capture: true, once: true });
  window.addEventListener('keydown', handleFirstInteraction, { capture: true, once: true });
}
