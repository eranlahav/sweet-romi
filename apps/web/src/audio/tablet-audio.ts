/**
 * Cross-platform Tablet Audio & Hardware Helper
 * Built for BOTH iPadOS Safari PWA (iPad Air) and Android Chrome PWA (Xiaomi Pad 7 Pro & Android phone).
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

/**
 * Starts microphone with Acoustic Echo Cancellation (AEC), noise suppression & AGC,
 * reporting live RMS volume (0..1) for the 2D avatar and Stage 0 acoustic tests.
 */
export async function startMicWithAec(onRms: (rms: number) => void): Promise<MicSession> {
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    throw new Error("AudioContext אינו נתמך בדפדפן זה.");
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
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
      stream.getTracks().forEach((t) => t.stop());
      void ctx.close();
      onRms(0);
    },
  };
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
