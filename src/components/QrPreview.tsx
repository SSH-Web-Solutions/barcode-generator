import { useEffect, useRef, useState } from 'react';
import { generateQrCanvas } from '../lib/qrGenerator';
import type { QrOptions } from '../lib/qrGenerator';

interface Props {
  options: QrOptions;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
}

export function QrPreview({ options, onCanvasReady }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!options.content.trim()) {
      onCanvasReady?.(null);
      return;
    }

    setGenerating(true);
    setError(null);

    generateQrCanvas({ ...options, size: 512 })
      .then((canvas) => {
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
          canvas.style.width = '100%';
          canvas.style.height = '100%';
          canvas.style.objectFit = 'contain';
          containerRef.current.appendChild(canvas);
        }
        onCanvasReady?.(canvas);
        setGenerating(false);
      })
      .catch(() => {
        setError('Failed to generate QR code. Check your input.');
        onCanvasReady?.(null);
        setGenerating(false);
      });
  }, [options.content, options.fgColor, options.bgColor, options.errorCorrection, options.logoDataUrl, options.logoSize]);

  return (
    <div className="flex items-center justify-center w-full aspect-square rounded-2xl overflow-hidden bg-white shadow-lg relative">
      {!options.content.trim() && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100">
          <div className="w-16 h-16 rounded-2xl border-4 border-dashed border-slate-300 flex items-center justify-center">
            <div className="w-8 h-8 rounded border-4 border-slate-300" />
          </div>
          <p className="mt-3 text-sm text-slate-400">Enter content to generate</p>
        </div>
      )}

      {generating && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
          <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-50 z-10 p-4">
          <p className="text-sm text-red-500 text-center">{error}</p>
        </div>
      )}

      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}