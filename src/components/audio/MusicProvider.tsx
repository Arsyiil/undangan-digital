"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type Mode = "file" | "synth" | null;

interface MusicContextValue {
  started: boolean;
  playing: boolean;
  mode: Mode;
  /** Panggil di dalam gesture pengguna (klik "Buka Undangan"). */
  start: () => void;
  toggle: () => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

const TARGET_VOLUME = 0.55;
const SYNTH_LEVEL = 0.16;

/* ---------------------------------------------------------------------------
 * Fallback: pad ambient lembut via Web Audio API (tanpa file audio).
 * ------------------------------------------------------------------------ */
const CHORDS: number[][] = [
  // frekuensi (Hz) — Fmaj9, Am7, Dm9, Bbmaj7(#11)
  [174.61, 220.0, 261.63, 329.63, 392.0],
  [220.0, 261.63, 329.63, 392.0, 493.88],
  [146.83, 220.0, 261.63, 349.23, 329.63 * 2],
  [116.54, 233.08, 293.66, 349.23, 440.0],
];
const CHORD_SECONDS = 7.5;

class AmbientSynth {
  private ctx: AudioContext;
  private master: GainNode;
  private filter: BiquadFilterNode;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.filter = ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = 1400;
    this.filter.Q.value = 0.4;

    // Gema sederhana: delay dengan umpan balik
    const delay = ctx.createDelay(2);
    delay.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.35;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;

    this.filter.connect(this.master);
    this.filter.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(this.master);
    this.master.connect(ctx.destination);
  }

  private playChord(at: number) {
    const chord = CHORDS[this.step % CHORDS.length];
    this.step += 1;
    const end = at + CHORD_SECONDS + 3;
    chord.forEach((freq, i) => {
      (["sine", "triangle"] as OscillatorType[]).forEach((type, j) => {
        const osc = this.ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = freq;
        osc.detune.value = j === 0 ? -4 : 5;
        const g = this.ctx.createGain();
        const peak = (type === "sine" ? 0.11 : 0.035) / (1 + i * 0.25);
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(peak, at + 2.6);
        g.gain.setValueAtTime(peak, at + CHORD_SECONDS - 0.5);
        g.gain.linearRampToValueAtTime(0, end);
        osc.connect(g);
        g.connect(this.filter);
        osc.start(at);
        osc.stop(end + 0.1);
      });
    });
    // Denting "lonceng" halus
    [0.6, 2.4, 4.8].forEach((offset, k) => {
      const bell = this.ctx.createOscillator();
      bell.type = "sine";
      bell.frequency.value = chord[(k + 2) % chord.length] * 2;
      const bg = this.ctx.createGain();
      const t = at + offset;
      bg.gain.setValueAtTime(0, t);
      bg.gain.linearRampToValueAtTime(0.03, t + 0.02);
      bg.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      bell.connect(bg);
      bg.connect(this.filter);
      bell.start(t);
      bell.stop(t + 2.4);
    });
  }

  start() {
    const now = this.ctx.currentTime;
    this.playChord(now + 0.05);
    this.timer = setInterval(() => this.playChord(this.ctx.currentTime + 0.05), CHORD_SECONDS * 1000);
    this.fadeTo(SYNTH_LEVEL, 3.5);
  }

  fadeTo(level: number, seconds: number) {
    const now = this.ctx.currentTime;
    const g = this.master.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(level, now + seconds);
  }

  async pause() {
    this.fadeTo(0, 0.6);
    await new Promise((r) => setTimeout(r, 650));
    await this.ctx.suspend();
  }

  async resume() {
    await this.ctx.resume();
    this.fadeTo(SYNTH_LEVEL, 1.5);
  }

  destroy() {
    if (this.timer) clearInterval(this.timer);
    void this.ctx.close();
  }
}

/* ---------------------------------------------------------------------------
 * Provider
 * ------------------------------------------------------------------------ */
export function MusicProvider({ src, children }: { src: string; children: ReactNode }) {
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<Mode>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const synthRef = useRef<AmbientSynth | null>(null);
  const fadeRef = useRef<number | null>(null);
  const modeRef = useRef<Mode>(null);
  const resumeOnVisibleRef = useRef(false);

  const fadeAudio = useCallback((audio: HTMLAudioElement, to: number, ms: number, done?: () => void) => {
    if (fadeRef.current) cancelAnimationFrame(fadeRef.current);
    const from = audio.volume;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      // ease-in-out sinus agar naik/turun terasa alami
      const eased = 0.5 - Math.cos(Math.PI * p) / 2;
      audio.volume = Math.max(0, Math.min(1, from + (to - from) * eased));
      if (p < 1) fadeRef.current = requestAnimationFrame(step);
      else {
        fadeRef.current = null;
        done?.();
      }
    };
    fadeRef.current = requestAnimationFrame(step);
  }, []);

  const startSynth = useCallback(() => {
    if (modeRef.current === "synth") return;
    const ctx = ctxRef.current;
    if (!ctx) return;
    audioRef.current?.pause();
    modeRef.current = "synth";
    setMode("synth");
    void ctx.resume().then(() => {
      const synth = new AmbientSynth(ctx);
      synthRef.current = synth;
      synth.start();
      setPlaying(true);
    });
  }, []);

  const start = useCallback(() => {
    if (started) return;
    setStarted(true);

    // AudioContext dibuat sinkron di dalam gesture agar tidak diblokir autoplay policy.
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) ctxRef.current = new Ctor();

    if (!src) {
      startSynth();
      return;
    }

    const audio = new Audio();
    audio.src = src;
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audioRef.current = audio;
    audio.addEventListener("error", startSynth, { once: true });

    audio
      .play()
      .then(() => {
        if (modeRef.current === "synth") return;
        modeRef.current = "file";
        setMode("file");
        setPlaying(true);
        void ctxRef.current?.suspend();
        fadeAudio(audio, TARGET_VOLUME, 2800);
      })
      .catch(startSynth);
  }, [started, src, startSynth, fadeAudio]);

  const pause = useCallback(() => {
    setPlaying(false);
    if (modeRef.current === "file" && audioRef.current) {
      const a = audioRef.current;
      fadeAudio(a, 0, 600, () => a.pause());
    } else if (modeRef.current === "synth") {
      void synthRef.current?.pause();
    }
  }, [fadeAudio]);

  const resume = useCallback(() => {
    setPlaying(true);
    if (modeRef.current === "file" && audioRef.current) {
      const a = audioRef.current;
      void a.play().then(() => fadeAudio(a, TARGET_VOLUME, 1400));
    } else if (modeRef.current === "synth") {
      void synthRef.current?.resume();
    }
  }, [fadeAudio]);

  const toggle = useCallback(() => {
    if (playing) pause();
    else resume();
  }, [playing, pause, resume]);

  // Jeda saat tab disembunyikan, lanjutkan saat kembali.
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && playing) {
        resumeOnVisibleRef.current = true;
        pause();
      } else if (!document.hidden && resumeOnVisibleRef.current) {
        resumeOnVisibleRef.current = false;
        resume();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [playing, pause, resume]);

  // Bersihkan saat unmount
  useEffect(() => {
    return () => {
      if (fadeRef.current) cancelAnimationFrame(fadeRef.current);
      audioRef.current?.pause();
      synthRef.current?.destroy();
      if (!synthRef.current) void ctxRef.current?.close();
    };
  }, []);

  const value = useMemo(
    () => ({ started, playing, mode, start, toggle }),
    [started, playing, mode, start, toggle],
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error("useMusic harus dipakai di dalam <MusicProvider>.");
  return ctx;
}
