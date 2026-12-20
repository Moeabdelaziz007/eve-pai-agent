"use client";

import { MicIcon, MicOffIcon, SendIcon, Volume2Icon, VolumeXIcon, XIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onend: (() => void) | null;
  onerror: ((event: { readonly error: string }) => void) | null;
  onresult: ((event: { readonly resultIndex: number; readonly results: ArrayLike<ArrayLike<{ readonly transcript: string }> & { readonly isFinal?: boolean }> }) => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function VoiceModeModal({
  initialTranscript = "",
  onClose,
  onSendTranscript,
  open,
}: {
  readonly initialTranscript?: string;
  readonly onClose: () => void;
  readonly onSendTranscript: (text: string) => void;
  readonly open: boolean;
}) {
  const { locale, messages } = useI18n();
  const [transcript, setTranscript] = useState(initialTranscript);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [rate, setRate] = useState<1 | 1.25 | 1.5>(1);
  const [notice, setNotice] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const baseTranscriptRef = useRef(initialTranscript);
  const listeningRef = useRef(false);
  const speakingRef = useRef(false);

  useEffect(() => {
    listeningRef.current = listening;
  }, [listening]);

  useEffect(() => {
    speakingRef.current = speaking;
  }, [speaking]);

  const stopMic = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore already stopped recognition
    }
    recognitionRef.current = null;
    audioStreamRef.current?.getTracks().forEach((track) => track.stop());
    audioStreamRef.current = null;
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setListening(false);
  }, []);

  const startMic = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setNotice(messages.voiceNotSupported);
      return;
    }

    setNotice(null);
    baseTranscriptRef.current = transcript.trim();

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = locale === "ar" ? "ar-SA" : "en-US";

    recognition.onresult = (event) => {
      let combined = "";
      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result?.[0]?.transcript) {
          combined += `${result[0].transcript} `;
        }
      }
      const next = [baseTranscriptRef.current, combined.trim()].filter(Boolean).join(" ");
      setTranscript(next);
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setNotice(messages.voiceDenied);
        stopMic();
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setListening(true);
    } catch {
      setNotice(messages.voiceNotSupported);
      return;
    }

    if (navigator.mediaDevices?.getUserMedia) {
      void navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          audioStreamRef.current = stream;
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (!AudioCtx) return;
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          audioCtxRef.current = ctx;
          analyserRef.current = analyser;
        })
        .catch(() => {
          // SpeechRecognition may still run gracefully without AnalyserNode
        });
    }
  }, [locale, messages.voiceDenied, messages.voiceNotSupported, stopMic, transcript]);

  useEffect(() => {
    if (open) {
      setTranscript(initialTranscript);
      baseTranscriptRef.current = initialTranscript;
      setNotice(null);
    } else {
      stopMic();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setSpeaking(false);
    }
  }, [initialTranscript, open, stopMic]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 176;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const data = new Uint8Array(32);
    let rafId = 0;
    let phase = 0;

    const draw = () => {
      rafId = window.requestAnimationFrame(draw);
      phase += 0.04;

      let amp = 0;
      const analyser = analyserRef.current;
      if (analyser && listeningRef.current) {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i += 1) {
          sum += data[i] ?? 0;
        }
        amp = sum / (data.length * 255);
      } else if (listeningRef.current) {
        amp = 0.25 + Math.abs(Math.sin(phase * 2.1)) * 0.22;
      } else if (speakingRef.current) {
        amp = 0.3 + Math.abs(Math.sin(phase * 3)) * 0.25;
      }

      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const baseR = 44 + amp * 24;

      const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, baseR + 30);
      if (listeningRef.current) {
        glow.addColorStop(0, "rgba(239, 68, 68, 0.55)");
        glow.addColorStop(0.55, "rgba(56, 189, 248, 0.25)");
        glow.addColorStop(1, "rgba(56, 189, 248, 0)");
      } else if (speakingRef.current) {
        glow.addColorStop(0, "rgba(37, 99, 235, 0.55)");
        glow.addColorStop(0.55, "rgba(16, 185, 129, 0.25)");
        glow.addColorStop(1, "rgba(16, 185, 129, 0)");
      } else {
        glow.addColorStop(0, "rgba(56, 189, 248, 0.42)");
        glow.addColorStop(0.6, "rgba(99, 102, 241, 0.16)");
        glow.addColorStop(1, "rgba(99, 102, 241, 0)");
      }
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR + 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      const rings = 48;
      for (let i = 0; i <= rings; i += 1) {
        const a = (i / rings) * Math.PI * 2;
        const wobble = Math.sin(a * 5 + phase * 2.2) * (listeningRef.current || speakingRef.current ? 4 + amp * 10 : 1.5);
        const r = baseR + wobble;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      const orb = ctx.createLinearGradient(cx - baseR, cy - baseR, cx + baseR, cy + baseR);
      if (listeningRef.current) {
        orb.addColorStop(0, "#ef4444");
        orb.addColorStop(1, "#f97316");
      } else if (speakingRef.current) {
        orb.addColorStop(0, "#2563eb");
        orb.addColorStop(1, "#10b981");
      } else {
        orb.addColorStop(0, "#2563eb");
        orb.addColorStop(0.55, "#6366f1");
        orb.addColorStop(1, "#06b6d4");
      }
      ctx.fillStyle = orb;
      ctx.fill();
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, open]);

  const handleTestSpeak = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const text = transcript.trim();
    if (!text) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = locale === "ar" ? "ar-SA" : "en-US";
    utter.rate = rate;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  }, [locale, rate, speaking, transcript]);

  const cycleRate = useCallback(() => {
    setRate((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1));
  }, []);

  if (!open) return null;

  const statusLabel = listening
    ? messages.voiceStateListening
    : speaking
      ? messages.voiceStateSpeaking
      : messages.voiceStateReady;

  return (
    <div
      aria-labelledby="pai-voice-modal-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="text-sm font-bold text-foreground" id="pai-voice-modal-title">
            {messages.voiceModalTitle}
          </div>
          <button
            aria-label={messages.voiceClose}
            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={onClose}
            type="button"
          >
            <XIcon className="size-4" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-3.5 bg-[radial-gradient(circle_at_50%_26%,var(--accent),transparent_70%)] px-5 py-6 text-center">
          <canvas className="size-44" height={176} ref={canvasRef} width={176} />

          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3 py-1 text-xs font-semibold text-foreground shadow-xs">
            <span
              className={cn(
                "size-2 rounded-full",
                listening
                  ? "pai-rec-dot bg-destructive"
                  : speaking
                    ? "pai-rec-dot bg-primary"
                    : "bg-emerald-500",
              )}
            />
            <span>{statusLabel}</span>
          </div>

          <textarea
            className="min-h-20 max-h-36 w-full resize-none rounded-2xl border border-border bg-background/90 px-3.5 py-2.5 text-sm leading-relaxed text-foreground outline-none focus:border-primary"
            dir="auto"
            onChange={(event) => setTranscript(event.target.value)}
            placeholder={messages.voiceTranscriptPlaceholder}
            rows={3}
            value={transcript}
          />

          {notice ? (
            <p className="w-full rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
              {notice}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
                autoSpeak
                  ? "border-primary/35 bg-accent text-primary"
                  : "border-border bg-card text-muted-foreground",
              )}
              onClick={() => setAutoSpeak((prev) => !prev)}
              type="button"
            >
              {autoSpeak ? <Volume2Icon className="size-3.5" /> : <VolumeXIcon className="size-3.5" />}
              <span>{messages.voiceAutoSpeak}</span>
            </button>
            <button
              className="inline-flex h-8 items-center rounded-lg border border-border bg-card px-2.5 font-mono text-xs font-semibold text-foreground hover:border-primary"
              onClick={cycleRate}
              type="button"
            >
              {rate}x
            </button>
            <button
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:border-primary disabled:opacity-45"
              disabled={!transcript.trim()}
              onClick={handleTestSpeak}
              type="button"
            >
              <Volume2Icon className="size-3.5" />
              <span>{speaking ? messages.stopReading : messages.readAloud}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/30 px-4 py-3">
          <button
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold text-white shadow-md transition-opacity hover:opacity-95",
              listening ? "bg-destructive" : "bg-primary",
            )}
            onClick={listening ? stopMic : startMic}
            type="button"
          >
            {listening ? <MicOffIcon className="size-4" /> : <MicIcon className="size-4" />}
            <span>{listening ? messages.voiceStopListening : messages.voiceStartListening}</span>
          </button>

          <button
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-45"
            disabled={!transcript.trim()}
            onClick={() => {
              const cleaned = transcript.trim();
              if (!cleaned) return;
              stopMic();
              onSendTranscript(cleaned);
              onClose();
            }}
            type="button"
          >
            <SendIcon className="size-3.5" />
            <span>{messages.voiceSendToChat}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
