/**
 * Cross-platform Tablet Audio & Hardware Helper
 * Built for BOTH iPadOS Safari PWA (iPad Air) and Android Chrome PWA (Xiaomi Pad 7 Pro & Android phone).
 * Supports 16kHz PCM16 mic streaming into Gemini Live and gapless 24kHz PCM16 playback.
 */

export interface DeviceCapabilities {
  userAgent: string;
  isStandalonePwa: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  hasWakeLockApi: boolean;
  hasMediaDevices: boolean;
  hasSpeechSynthesis: boolean;
}

export function detectDeviceCapabilities(): DeviceCapabilities {
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isStandalonePwa =
    window.matchMedia("(display-mode: standalone)").matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);

  return {
    userAgent: ua,
    isStandalonePwa,
    isIOS,
    isAndroid,
    hasWakeLockApi: "wakeLock" in navigator,
    hasMediaDevices: Boolean(navigator.mediaDevices?.getUserMedia),
    hasSpeechSynthesis: "speechSynthesis" in window,
  };
}

export interface MicSession {
  stop: () => void;
}

function getAudioContextCtor(): typeof AudioContext | null {
  return (
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
    null
  );
}

/** Downsamples Float32 PCM from srcRate to 16kHz Int16 mono and base64-encodes it. */
function float32ToBase64Pcm16k(input: Float32Array, srcRate: number): string {
  const targetRate = 16000;
  const ratio = srcRate / targetRate;
  const outLength = Math.max(1, Math.floor(input.length / ratio));
  const int16 = new Int16Array(outLength);

  for (let i = 0; i < outLength; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      sum += input[j] ?? 0;
      count++;
    }
    const sample = count > 0 ? sum / count : input[start] ?? 0;
    const clamped = Math.max(-1, Math.min(1, sample));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }

  const bytes = new Uint8Array(int16.buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

/**
 * Starts microphone with Acoustic Echo Cancellation (AEC), noise suppression & AGC,
 * reporting live RMS volume (0..1) for the 2D avatar and optionally emitting 16kHz PCM16 base64 chunks.
 */
export async function startMicWithAec(
  onRms: (rms: number) => void,
  onPcm16Chunk?: (base64Pcm16k: string) => void,
): Promise<MicSession> {
  const AudioCtx = getAudioContextCtor();
  if (!AudioCtx) {
    throw new Error("AudioContext אינו נתמך בדפדפן זה.");
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
      channelCount: 1,
    },
  });

  const ctx = new AudioCtx();
  if (ctx.state === "suspended") {
    await ctx.resume();
  }

  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 512;
  source.connect(analyser);

  let processor: ScriptProcessorNode | null = null;
  let silentGain: GainNode | null = null;

  if (onPcm16Chunk) {
    processor = ctx.createScriptProcessor(4096, 1, 1);
    silentGain = ctx.createGain();
    silentGain.gain.value = 0;
    processor.onaudioprocess = (ev) => {
      const channel = ev.inputBuffer.getChannelData(0);
      if (channel.length > 0) {
        onPcm16Chunk(float32ToBase64Pcm16k(channel, ctx.sampleRate));
      }
    };
    source.connect(processor);
    processor.connect(silentGain);
    silentGain.connect(ctx.destination);
  }

  const data = new Uint8Array(analyser.fftSize);
  let rafId = 0;

  const loop = () => {
    analyser.getByteTimeDomainData(data);
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      const normalized = ((data[i] ?? 128) - 128) / 128;
      sum += normalized * normalized;
    }
    const rms = Math.sqrt(sum / data.length);
    onRms(Math.min(1, rms * 3.5));
    rafId = requestAnimationFrame(loop);
  };
  loop();

  return {
    stop: () => {
      cancelAnimationFrame(rafId);
      if (processor) {
        processor.onaudioprocess = null;
        try {
          processor.disconnect();
        } catch {
          // ignore
        }
      }
      if (silentGain) {
        try {
          silentGain.disconnect();
        } catch {
          // ignore
        }
      }
      stream.getTracks().forEach((t) => t.stop());
      void ctx.close();
      onRms(0);
    },
  };
}

/**
 * Gapless 24kHz Int16 PCM mono player for Gemini Live audio responses.
 * Must call unlock() inside a user gesture (tap on Chef Emily) for iPadOS Safari.
 */
export class Pcm24kPlayer {
  private ctx: AudioContext | null = null;
  private nextTime = 0;
  private activeSources = new Set<AudioBufferSourceNode>();
  private onSpeakingChange?: (speaking: boolean) => void;

  constructor(onSpeakingChange?: (speaking: boolean) => void) {
    this.onSpeakingChange = onSpeakingChange;
  }

  unlock(): void {
    const AudioCtx = getAudioContextCtor();
    if (!AudioCtx) return;
    if (!this.ctx || this.ctx.state === "closed") {
      this.ctx = new AudioCtx({ sampleRate: 24000 });
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
  }

  enqueue(base64Pcm24k: string): void {
    this.unlock();
    if (!this.ctx) return;

    const binary = atob(base64Pcm24k);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const int16 = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
    if (int16.length === 0) return;

    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) {
      float32[i] = (int16[i] ?? 0) / 0x8000;
    }

    const buffer = this.ctx.createBuffer(1, float32.length, 24000);
    buffer.copyToChannel(float32, 0);

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.ctx.destination);

    const now = this.ctx.currentTime;
    const startAt = Math.max(now + 0.02, this.nextTime);
    this.nextTime = startAt + buffer.duration;

    this.activeSources.add(src);
    if (this.activeSources.size === 1) {
      this.onSpeakingChange?.(true);
    }

    src.onended = () => {
      this.activeSources.delete(src);
      if (this.activeSources.size === 0) {
        this.onSpeakingChange?.(false);
      }
    };
    src.start(startAt);
  }

  clear(): void {
    for (const src of this.activeSources) {
      try {
        src.stop();
      } catch {
        // ignore
      }
    }
    this.activeSources.clear();
    if (this.ctx) {
      this.nextTime = this.ctx.currentTime;
    }
    this.onSpeakingChange?.(false);
  }
}

export async function requestKitchenWakeLock(): Promise<{
  active: boolean;
  release: () => Promise<void>;
  noteHe: string;
}> {
  if (!("wakeLock" in navigator)) {
    return {
      active: false,
      release: async () => {},
      noteHe: "Wake Lock API אינו נתמך בדפדפן זה — יש להשאיר תאורת מסך או להשתמש בחלופת השארת מסך ער.",
    };
  }
  try {
    const sentinel = await navigator.wakeLock.request("screen");
    return {
      active: true,
      release: async () => {
        await sentinel.release();
      },
      noteHe: "Wake Lock פעיל — המסך יישאר ער במטבח.",
    };
  } catch {
    return {
      active: false,
      release: async () => {},
      noteHe: "הדפדפן חסם Wake Lock (ב-iPadOS PWA נדרשת מחוות מגע חוזרת).",
    };
  }
}

/**
 * Plays a pre-approved, deterministic Hebrew parent alert on hazardous steps (v4.0 P0).
 * Never uses free-form generative AI output.
 */
export function playPreApprovedParentAlert(textHe: string): void {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(textHe);
  utter.lang = "he-IL";
  utter.rate = 0.95;
  window.speechSynthesis.speak(utter);
}
