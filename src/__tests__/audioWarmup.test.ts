import { describe, it, expect, vi } from 'vitest';
import { warmUpAudioContext } from '../utils/audioWarmup';

describe('warmUpAudioContext', () => {
  it('resumes a suspended AudioContext and plays a silent buffer once', () => {
    const start = vi.fn();
    const resume = vi.fn(() => Promise.resolve());
    const created: unknown[] = [];
    class FakeAudioContext {
      state = 'suspended';
      destination = {};
      constructor() { created.push(this); }
      resume = resume;
      createBuffer = vi.fn(() => ({}));
      createBufferSource = vi.fn(() => ({ connect: vi.fn(), start, buffer: null }));
    }
    Object.defineProperty(window, 'AudioContext', { value: FakeAudioContext, configurable: true });

    warmUpAudioContext();
    expect(resume).toHaveBeenCalled();
    expect(start).toHaveBeenCalledWith(0);

    // Second call is a no-op once warmed up
    warmUpAudioContext();
    expect(created).toHaveLength(1);
  });

  it('primes HTMLMediaElement using a CSP-safe blob: URL (never data:) and revokes it after playback ends', async () => {
    vi.resetModules();
    const origUA = navigator.userAgent;
    Object.defineProperty(navigator, 'userAgent', { value: 'Mozilla/5.0 Chrome/130', configurable: true });

    const listeners: Record<string, () => void> = {};
    const audioSrcs: string[] = [];
    class FakeAudio {
      volume = 1;
      constructor(src: string) {
        audioSrcs.push(src);
      }
      addEventListener(event: string, fn: () => void) {
        listeners[event] = fn;
      }
      play() {
        return Promise.resolve();
      }
    }

    const createObjectURL = vi.fn(() => 'blob:https://basiclanguage.school/silent-wav');
    const revokeObjectURL = vi.fn();
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
    vi.stubGlobal('Audio', FakeAudio);

    try {
      const mod = await import('../utils/audioWarmup');
      mod.warmUpAudioContext();

      expect(createObjectURL).toHaveBeenCalledTimes(1);
      expect(audioSrcs).toEqual(['blob:https://basiclanguage.school/silent-wav']);
      expect(audioSrcs[0].startsWith('blob:')).toBe(true);
      expect(audioSrcs[0].startsWith('data:')).toBe(false);

      listeners.ended?.();
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:https://basiclanguage.school/silent-wav');
      // Revoking is idempotent even if error fires after ended
      listeners.error?.();
      expect(revokeObjectURL).toHaveBeenCalledTimes(1);
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
      vi.unstubAllGlobals();
      Object.defineProperty(navigator, 'userAgent', { value: origUA, configurable: true });
    }
  });
});
