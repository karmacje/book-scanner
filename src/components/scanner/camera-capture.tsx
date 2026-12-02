"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface CameraCaptureProps {
  onCapture: (image: Blob) => void;
  onError: (message: string) => void;
}

function getCameraErrorMessage(error: unknown): string {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "SecurityError") {
      return "Camera access was denied. Allow camera access or choose an image below.";
    }
    if (error.name === "NotFoundError") {
      return "No camera was found. Choose an image from your device instead.";
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Could not start the camera. Choose an image from your device instead.";
}

export function CameraCapture({ onCapture, onError }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mountedRef = useRef(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [starting, setStarting] = useState(false);

  const releaseCamera = useCallback((updateState = true) => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (updateState) {
      setCameraActive(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      releaseCamera(false);
    };
  }, [releaseCamera]);

  async function startCamera() {
    onError("");
    setStarting(true);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Camera access is not available in this browser. Choose an image from your device instead.",
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });

      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) {
        throw new Error("Camera preview could not be initialized.");
      }
      video.srcObject = stream;
      await video.play();
      if (mountedRef.current) {
        setCameraActive(true);
      }
    } catch (error) {
      releaseCamera();
      onError(getCameraErrorMessage(error));
    } finally {
      if (mountedRef.current) {
        setStarting(false);
      }
    }
  }

  function captureFrame() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      onError("Wait for the camera preview to appear, then try again.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      onError("Could not prepare the camera image. Please try again.");
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (image) => {
        if (!image) {
          onError("Could not capture the camera image. Please try again.");
          return;
        }
        onError("");
        onCapture(image);
      },
      "image/jpeg",
      0.92,
    );
  }

  return (
    <div className="space-y-4">
      {cameraActive ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            className="min-h-12 flex-1 rounded-xl bg-emerald-900 px-5 font-semibold text-white transition hover:bg-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
            onClick={captureFrame}
            type="button"
          >
            Capture and scan
          </button>
          <button
            className="min-h-12 rounded-xl border border-emerald-200 bg-emerald-50 px-4 font-semibold text-emerald-950 transition hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
            onClick={() => releaseCamera()}
            type="button"
          >
            Close camera
          </button>
        </div>
      ) : (
        <button
          className="min-h-12 w-full rounded-xl bg-emerald-900 px-5 font-semibold text-white transition hover:bg-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={starting}
          onClick={startCamera}
          type="button"
        >
          {starting ? "Opening camera..." : "Scan with camera"}
        </button>
      )}

      <div className="relative aspect-[4/5] max-h-[34rem] overflow-hidden rounded-3xl border border-stone-800 bg-stone-950 shadow-lg">
        <video
          autoPlay
          className={`h-full w-full object-cover ${cameraActive ? "block" : "hidden"}`}
          muted
          playsInline
          ref={videoRef}
        />
        {cameraActive ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[78%] aspect-[0.72/1] -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 border-white/90 shadow-[0_0_0_999px_rgba(0,0,0,0.28)]"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
            <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-emerald-100">
              <svg
                aria-hidden="true"
                className="h-8 w-8"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.2-2h6.6l1.2 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
                <circle
                  cx="12"
                  cy="12.5"
                  r="3.25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">
              Rear camera
            </span>
            <p className="mt-2 text-xl font-semibold">Frame the book cover</p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-stone-300">
              Keep the title and author inside the guide.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
