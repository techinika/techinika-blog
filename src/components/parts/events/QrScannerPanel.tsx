"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import {
  Camera,
  CameraOff,
  ImageUp,
  Loader2,
  QrCode,
  RefreshCw,
  Search,
} from "lucide-react";

interface QrScannerPanelProps {
  onDetect: (value: string) => void;
  verifying: boolean;
}

export default function QrScannerPanel({
  onDetect,
  verifying,
}: QrScannerPanelProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastScannedRef = useRef<{ value: string; at: number }>({
    value: "",
    at: 0,
  });

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment",
  );
  const [manualInput, setManualInput] = useState("");
  const [imageError, setImageError] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setCameraStarting(false);
  }, []);

  const handleScanMatch = useCallback(
    (rawValue: string) => {
      const cleaned = rawValue.trim();
      if (!cleaned) return;
      const now = Date.now();
      if (
        lastScannedRef.current.value === cleaned &&
        now - lastScannedRef.current.at < 3000
      ) {
        return;
      }
      lastScannedRef.current = { value: cleaned, at: now };
      onDetect(cleaned);
    },
    [onDetect],
  );

  const startCamera = useCallback(
    async (mode: "environment" | "user") => {
      stopCamera();
      setCameraError(null);

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        setCameraError(
          "Camera access is not available in this browser context. Use QR image upload or manual ID entry below.",
        );
        return;
      }

      setCameraStarting(true);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        video.srcObject = stream;
        await video.play();
        setCameraActive(true);
        setCameraStarting(false);

        let lastFrameTime = 0;
        const scanLoop = (timestamp: number) => {
          if (!streamRef.current || !videoRef.current) return;

          if (timestamp - lastFrameTime >= 90) {
            lastFrameTime = timestamp;
            const currentVideo = videoRef.current;
            const canvas = canvasRef.current;

            if (
              canvas &&
              currentVideo.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA &&
              currentVideo.videoWidth > 0 &&
              currentVideo.videoHeight > 0
            ) {
              const targetW = Math.min(currentVideo.videoWidth, 640);
              const scale = targetW / currentVideo.videoWidth;
              const targetH = Math.round(currentVideo.videoHeight * scale);

              if (canvas.width !== targetW || canvas.height !== targetH) {
                canvas.width = targetW;
                canvas.height = targetH;
              }

              const ctx = canvas.getContext("2d", { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(currentVideo, 0, 0, targetW, targetH);
                const imageData = ctx.getImageData(0, 0, targetW, targetH);
                const decoded = jsQR(
                  imageData.data,
                  imageData.width,
                  imageData.height,
                  { inversionAttempts: "dontInvert" },
                );

                if (decoded?.data) {
                  handleScanMatch(decoded.data);
                }
              }
            }
          }

          rafRef.current = requestAnimationFrame(scanLoop);
        };

        rafRef.current = requestAnimationFrame(scanLoop);
      } catch (err: unknown) {
        setCameraStarting(false);
        setCameraActive(false);
        const msg =
          err instanceof Error && err.name === "NotAllowedError"
            ? "Camera permission was denied. Allow camera access or scan using an uploaded QR image or manual ID below."
            : "Could not start the camera on this device. Use QR image upload or manual ID entry below.";
        setCameraError(msg);
      }
    },
    [stopCamera, handleScanMatch],
  );

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const handleToggleFacing = () => {
    const nextMode = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextMode);
    if (cameraActive) {
      void startCamera(nextMode);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setImageError(null);

    try {
      const bitmap = await createImageBitmap(file);
      const maxDim = 1024;
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Canvas context unavailable");
      }

      ctx.drawImage(bitmap, 0, 0, width, height);
      bitmap.close();

      const imageData = ctx.getImageData(0, 0, width, height);
      const decoded = jsQR(imageData.data, width, height, {
        inversionAttempts: "attemptBoth",
      });

      if (!decoded?.data) {
        setImageError(
          "No readable QR code found in that image. Try a clearer screenshot or paste the Registration ID.",
        );
        return;
      }

      onDetect(decoded.data);
    } catch {
      setImageError("Could not read that image file. Please try another.");
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualInput.trim();
    if (!cleaned) return;
    onDetect(cleaned);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-primary flex items-center justify-center">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-950">
              Ticket QR Scanner
            </h2>
            <p className="text-xs text-slate-500">
              Point camera at attendee&apos;s QR pass or upload a ticket image
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {cameraActive ? (
            <>
              <button
                type="button"
                onClick={handleToggleFacing}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Flip Camera
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5"
              >
                <CameraOff className="w-3.5 h-3.5" />
                Stop
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => void startCamera(facingMode)}
              disabled={cameraStarting}
              className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              {cameraStarting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Camera className="w-3.5 h-3.5" />
              )}
              {cameraStarting ? "Starting..." : "Start Camera"}
            </button>
          )}
        </div>
      </div>

      {/* Live Video Viewfinder */}
      <div className="relative bg-slate-950 aspect-[4/3] sm:aspect-video flex items-center justify-center overflow-hidden">
        <video
          ref={videoRef}
          muted
          playsInline
          className={`w-full h-full object-cover ${cameraActive ? "block" : "hidden"}`}
        />
        <canvas ref={canvasRef} className="hidden" />

        {cameraActive ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-52 h-52 sm:w-60 sm:h-60 rounded-2xl border-2 border-blue-400/90 shadow-[0_0_0_9999px_rgba(2,6,23,0.45)] relative">
              <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-bold uppercase tracking-wider text-blue-200 bg-slate-950/80 px-2.5 py-0.5 rounded">
                {verifying ? "Verifying ticket..." : "Align QR inside frame"}
              </span>
            </div>
          </div>
        ) : (
          <div className="px-6 py-10 text-center max-w-sm">
            <div className="w-14 h-14 rounded-2xl bg-white/10 text-blue-300 flex items-center justify-center mx-auto mb-3">
              <Camera className="w-7 h-7" />
            </div>
            <p className="text-sm font-bold text-white mb-1">
              Camera Scanner Ready
            </p>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Click <strong>Start Camera</strong> to scan QR passes live at the
              door, or use image upload / manual ID lookup below.
            </p>
            <button
              type="button"
              onClick={() => void startCamera(facingMode)}
              disabled={cameraStarting}
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
            >
              {cameraStarting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Camera className="w-4 h-4" />
              )}
              {cameraStarting ? "Opening Camera..." : "Open Camera Scanner"}
            </button>
          </div>
        )}
      </div>

      {cameraError && (
        <div
          role="alert"
          className="mx-5 mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900"
        >
          {cameraError}
        </div>
      )}

      {imageError && (
        <div
          role="alert"
          className="mx-5 mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
        >
          {imageError}
        </div>
      )}

      {/* Upload & Manual Entry Fallbacks */}
      <div className="p-5 sm:p-6 space-y-4 bg-slate-50/70 border-t border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-600">
            Scan from a screenshot or ticket photo:
          </span>
          <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors inline-flex items-center gap-2">
            <ImageUp className="w-4 h-4 text-primary" />
            Upload QR Image
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>
        </div>

        <form onSubmit={handleManualSubmit} className="flex gap-2">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="Paste QR link or Registration ID (UUID)..."
            className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
          />
          <button
            type="submit"
            disabled={verifying || !manualInput.trim()}
            className="px-4 py-2.5 rounded-xl bg-slate-950 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 disabled:opacity-50 shrink-0"
          >
            {verifying ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            Verify
          </button>
        </form>
      </div>
    </div>
  );
}
