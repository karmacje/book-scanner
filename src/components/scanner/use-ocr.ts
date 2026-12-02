"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface OcrWorker {
  recognize(image: Blob | File): Promise<{ data: { text: string } }>;
  terminate(): Promise<unknown>;
}

export function useOcr() {
  const workerRef = useRef<OcrWorker | null>(null);
  const workerPromiseRef = useRef<Promise<OcrWorker> | null>(null);
  const mountedRef = useRef(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      const workerPromise = workerPromiseRef.current;
      if (workerPromise) {
        void workerPromise
          .then((worker) => worker.terminate())
          .catch((error: unknown) => {
            console.error("Could not stop the OCR worker cleanly.", error);
          });
      } else if (workerRef.current) {
        void workerRef.current.terminate().catch((error: unknown) => {
          console.error("Could not stop the OCR worker cleanly.", error);
        });
      }
    };
  }, []);

  const getWorker = useCallback(async () => {
    if (workerRef.current) {
      return workerRef.current;
    }

    if (!workerPromiseRef.current) {
      workerPromiseRef.current = (async () => {
        const { createWorker } = await import("tesseract.js");
        const worker = await createWorker("eng", 1, {
          logger: ({ progress: workerProgress }) => {
            if (mountedRef.current) {
              setProgress(Math.round(workerProgress * 100));
            }
          },
        });

        if (!mountedRef.current) {
          await worker.terminate();
          throw new Error("The scanner closed before OCR could start.");
        }

        workerRef.current = worker;
        return worker;
      })();
    }

    try {
      return await workerPromiseRef.current;
    } catch (error) {
      workerPromiseRef.current = null;
      throw error;
    }
  }, []);

  const recognize = useCallback(
    async (image: Blob | File) => {
      setIsProcessing(true);
      setProgress(0);

      try {
        const worker = await getWorker();
        const result = await worker.recognize(image);
        return result.data.text;
      } finally {
        if (mountedRef.current) {
          setIsProcessing(false);
        }
      }
    },
    [getWorker],
  );

  return { recognize, isProcessing, progress };
}
