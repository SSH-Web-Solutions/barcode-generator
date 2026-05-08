import { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';

interface Props {
  logoDataUrl: string | null;
  onLogoChange: (dataUrl: string | null) => void;
}

export function LogoUpload({ logoDataUrl, onLogoChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleFile(file: File) {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => onLogoChange(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-300">Center Logo (optional)</label>

      {logoDataUrl ? (
        <div className="flex items-center gap-3 p-3 bg-slate-800 border border-slate-700 rounded-xl">
          <img src={logoDataUrl} alt="Logo preview" className="w-12 h-12 object-contain rounded-lg bg-white p-1" />
          <span className="text-sm text-slate-400 flex-1">Logo uploaded</span>
          <button
            onClick={() => { onLogoChange(null); if (inputRef.current) inputRef.current.value = ''; }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
            dragging
              ? 'border-sky-500 bg-sky-500/10'
              : 'border-slate-600 bg-slate-800/50 hover:border-slate-500 hover:bg-slate-800'
          }`}
        >
          <Upload size={20} className="text-slate-400" />
          <p className="text-sm text-slate-400">
            <span className="text-sky-400 font-medium">Click to upload</span> or drag & drop
          </p>
          <p className="text-xs text-slate-600">PNG, JPG, SVG, WebP</p>
        </div>
      )}

      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onInputChange} />
    </div>
  );
}