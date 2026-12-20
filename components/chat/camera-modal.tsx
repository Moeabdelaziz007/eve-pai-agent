"use client";

import { CameraIcon, ExternalLinkIcon, RefreshCwIcon, UploadIcon, XIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { makeAttachmentId, type ChatAttachment } from "@/lib/chat/attachments";
import { useI18n } from "@/lib/i18n";

export function CameraCaptureModal({
  onCapture,
  onClose,
  onUploadFallback,
  open,
}: {
  readonly onCapture: (attachment: ChatAttachment) => void;
  readonly onClose: () => void;
  readonly onUploadFallback: () => void;
  readonly open: boolean;
}) {
  const { messages } = useI18n();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [status, setStatus] = useState<"starting" | "live" | "error">("starting");

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    if (!open) {
      stopStream();
      return;
    }

    let cancelled = false;
    setStatus("starting");

    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("error");
      return;
    }

    void navigator.mediaDevices
      .getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => {});
        }
        setStatus("live");
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("error");
        }
      });

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [facingMode, open, stopStream]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, open]);

  const handleCapture = useCallback(() => {
    const video = videoRef.current;
    if (!video || status !== "live") return;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    const maxDim = 1280;
    const scale = Math.min(1, maxDim / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
    const approxBytes = Math.round((dataUrl.length * 3) / 4);

    onCapture({
      id: makeAttachmentId(),
      name: `camera-${Date.now()}.jpg`,
      mediaType: "image/jpeg",
      size: approxBytes,
      dataUrl,
    });
    stopStream();
    onClose();
  }, [onCapture, onClose, status, stopStream]);

  if (!open) return null;

  return (
    <div
      aria-labelledby="pai-camera-modal-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground" id="pai-camera-modal-title">
            <CameraIcon className="size-4 text-primary" />
            <span>{messages.cameraTitle}</span>
          </div>
          <button
            aria-label={messages.cameraClose}
            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            onClick={onClose}
            type="button"
          >
            <XIcon className="size-4" />
          </button>
        </div>

        <div className="relative flex aspect-[4/3] w-full items-center justify-center bg-slate-950 text-center text-sm text-slate-200">
          <video
            autoPlay
            className={status === "live" ? "h-full w-full object-cover" : "hidden"}
            muted
            playsInline
            ref={videoRef}
          />
          {status === "starting" ? (
            <p className="px-6 text-xs text-slate-300">{messages.cameraStarting}</p>
          ) : null}
          {status === "error" ? (
            <div className="space-y-3 px-6">
              <p className="text-sm font-semibold text-white">{messages.cameraDeniedTitle}</p>
              <p className="text-xs leading-relaxed text-slate-300">{messages.cameraDeniedDesc}</p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
                  onClick={() => {
                    onClose();
                    onUploadFallback();
                  }}
                  type="button"
                >
                  <UploadIcon className="size-3.5" />
                  <span>{messages.cameraUploadFallback}</span>
                </button>
                <a
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/15"
                  href="https://camera.axiomid.app"
                  rel="noreferrer"
                  target="_blank"
                >
                  <span>{messages.openCameraStudio}</span>
                  <ExternalLinkIcon className="size-3.5" />
                </a>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border bg-muted/30 px-4 py-3">
          <button
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-45"
            disabled={status !== "live"}
            onClick={() => setFacingMode((prev) => (prev === "environment" ? "user" : "environment"))}
            type="button"
          >
            <RefreshCwIcon className="size-3.5" />
            <span>{messages.cameraFlip}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              className="inline-flex h-9 items-center rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
              onClick={onClose}
              type="button"
            >
              {messages.cameraClose}
            </button>
            <button
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-45"
              disabled={status !== "live"}
              onClick={handleCapture}
              type="button"
            >
              <CameraIcon className="size-3.5" />
              <span>{messages.cameraCapture}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
