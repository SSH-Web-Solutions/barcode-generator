import { useEffect, useRef, useState, useCallback } from 'react';
import { Download, Save, QrCode, Clock, Sliders } from 'lucide-react';
import { QrPreview } from './components/QrPreview';
import { LogoUpload } from './components/LogoUpload';
import { HistoryPanel } from './components/HistoryPanel';
import { supabase, getOrCreateSessionId } from './lib/supabase';

const sessionId = getOrCreateSessionId();
import { downloadCanvas } from './lib/qrGenerator';
import type { QrOptions } from './lib/qrGenerator';
import type { QrCodeRecord } from './lib/supabase';

type Tab = 'editor' | 'style' | 'history';
type ErrorLevel = 'L' | 'M' | 'Q' | 'H';

const ERROR_LEVELS: { value: ErrorLevel; label: string; desc: string }[] = [
  { value: 'L', label: 'Low (7%)', desc: 'Smallest size' },
  { value: 'M', label: 'Medium (15%)', desc: 'Balanced' },
  { value: 'Q', label: 'Quartile (25%)', desc: 'Recommended' },
  { value: 'H', label: 'High (30%)', desc: 'Best for logos' },
];

const PRESET_PALETTES = [
  { fg: '#000000', bg: '#ffffff', name: 'Classic' },
  { fg: '#0f172a', bg: '#f0f9ff', name: 'Ocean' },
  { fg: '#14532d', bg: '#f0fdf4', name: 'Forest' },
  { fg: '#7c2d12', bg: '#fff7ed', name: 'Rust' },
  { fg: '#374151', bg: '#f9fafb', name: 'Slate' },
  { fg: '#ffffff', bg: '#0f172a', name: 'Dark' },
];

export default function App() {
  const [content, setContent] = useState('');
  const [label, setLabel] = useState('');
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [errorCorrection, setErrorCorrection] = useState<ErrorLevel>('H');
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState(0.25);
  const [activeTab, setActiveTab] = useState<Tab>('editor');
  const [history, setHistory] = useState<QrCodeRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const qrOptions: QrOptions = {
    content,
    fgColor,
    bgColor,
    errorCorrection,
    logoDataUrl,
    logoSize,
  };

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    const { data } = await supabase
      .from('qr_codes')
      .select('*')
      .eq('user_session', sessionId)
      .order('created_at', { ascending: false })
      .limit(50);
    if (data) setHistory(data as QrCodeRecord[]);
  }

  async function saveToHistory() {
    if (!content.trim() || !canvasRef.current) return;
    setSaving(true);
    await supabase.from('qr_codes').insert({
      user_session: sessionId,
      content,
      label,
      has_logo: !!logoDataUrl,
      fg_color: fgColor,
      bg_color: bgColor,
      error_correction: errorCorrection,
    });
    setSaving(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
    loadHistory();
  }

  function handleDownload() {
    if (!canvasRef.current) return;
    const name = (label || content).replace(/[^a-z0-9]/gi, '_').slice(0, 40) || 'qrcode';
    downloadCanvas(canvasRef.current, `${name}.png`);
  }

  function handleSelectHistory(record: QrCodeRecord) {
    setContent(record.content);
    setLabel(record.label);
    setFgColor(record.fg_color);
    setBgColor(record.bg_color);
    setErrorCorrection(record.error_correction as ErrorLevel);
    setLogoDataUrl(null);
    setActiveTab('editor');
  }

  async function handleDeleteHistory(id: string) {
    await supabase.from('qr_codes').delete().eq('id', id);
    setHistory((prev) => prev.filter((r) => r.id !== id));
  }

  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement | null) => {
    canvasRef.current = canvas;
  }, []);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'editor', label: 'Content', icon: <QrCode size={16} /> },
    { id: 'style', label: 'Style', icon: <Sliders size={16} /> },
    { id: 'history', label: 'History', icon: <Clock size={16} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center">
              <QrCode size={18} className="text-white" />
            </div>
            <span className="font-semibold text-lg tracking-tight">QR Studio</span>
          </div>
          <p className="text-xs text-slate-500 hidden sm:block">Generate 2D barcodes with custom logos</p>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <div className="grid lg:grid-cols-[1fr_380px] gap-8 items-start">
          {/* Preview */}
          <div className="flex flex-col gap-6">
            <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl">
              <QrPreview options={qrOptions} onCanvasReady={handleCanvasReady} />

              <div className="flex gap-3 mt-5">
                <button
                  onClick={handleDownload}
                  disabled={!content.trim()}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium transition-colors"
                >
                  <Download size={16} />
                  Download PNG
                </button>
                <button
                  onClick={saveToHistory}
                  disabled={!content.trim() || saving}
                  className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-all ${
                    saveSuccess
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed'
                  }`}
                >
                  <Save size={16} />
                  {saveSuccess ? 'Saved!' : saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>

            {content.trim() && (
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Error correction', value: errorCorrection },
                  { label: 'Colors', value: `${fgColor} / ${bgColor}` },
                  { label: 'Logo', value: logoDataUrl ? 'Yes' : 'No' },
                ].map(({ label: l, value: v }) => (
                  <div key={l} className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 rounded-full text-xs text-slate-400">
                    <span className="text-slate-600">{l}:</span>
                    <span className="text-slate-300 font-medium">{v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Controls panel */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-slate-800">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'text-sky-400 border-b-2 border-sky-400 bg-sky-400/5'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                  {tab.id === 'history' && history.length > 0 && (
                    <span className="ml-0.5 bg-slate-700 text-slate-400 rounded-full px-1.5 py-0.5 text-[10px] leading-none">
                      {history.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="p-5 space-y-5">
              {activeTab === 'editor' && (
                <>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-300">Content</label>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Enter URL, text, phone number, email..."
                      rows={4}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30 resize-none transition-colors"
                    />
                    <p className="text-xs text-slate-600">{content.length} characters</p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-300">Label <span className="text-slate-600 font-normal">(optional)</span></label>
                    <input
                      type="text"
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="My website QR code"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30 transition-colors"
                    />
                  </div>

                  <LogoUpload logoDataUrl={logoDataUrl} onLogoChange={setLogoDataUrl} />

                  {logoDataUrl && (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="block text-sm font-medium text-slate-300">Logo size</label>
                        <span className="text-xs text-slate-500">{Math.round(logoSize * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="0.4"
                        step="0.01"
                        value={logoSize}
                        onChange={(e) => setLogoSize(parseFloat(e.target.value))}
                        className="w-full accent-sky-500"
                      />
                    </div>
                  )}
                </>
              )}

              {activeTab === 'style' && (
                <>
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-slate-300">Color presets</label>
                    <div className="grid grid-cols-3 gap-2">
                      {PRESET_PALETTES.map((p) => (
                        <button
                          key={p.name}
                          onClick={() => { setFgColor(p.fg); setBgColor(p.bg); }}
                          className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl border border-slate-700 hover:border-slate-500 transition-colors"
                        >
                          <div className="flex gap-1">
                            <div className="w-5 h-5 rounded-full border border-slate-600" style={{ backgroundColor: p.fg }} />
                            <div className="w-5 h-5 rounded-full border border-slate-600" style={{ backgroundColor: p.bg }} />
                          </div>
                          <span className="text-[11px] text-slate-400">{p.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-300">Foreground</label>
                      <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2">
                        <input
                          type="color"
                          value={fgColor}
                          onChange={(e) => setFgColor(e.target.value)}
                          className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                        />
                        <span className="text-sm font-mono text-slate-400 truncate">{fgColor}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-300">Background</label>
                      <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2">
                        <input
                          type="color"
                          value={bgColor}
                          onChange={(e) => setBgColor(e.target.value)}
                          className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                        />
                        <span className="text-sm font-mono text-slate-400 truncate">{bgColor}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-300">Error correction level</label>
                    <div className="grid grid-cols-2 gap-2">
                      {ERROR_LEVELS.map((level) => (
                        <button
                          key={level.value}
                          onClick={() => setErrorCorrection(level.value)}
                          className={`flex flex-col p-3 rounded-xl border text-left transition-colors ${
                            errorCorrection === level.value
                              ? 'border-sky-500 bg-sky-500/10 text-sky-300'
                              : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                          }`}
                        >
                          <span className="text-xs font-semibold">{level.label}</span>
                          <span className="text-[11px] mt-0.5 opacity-70">{level.desc}</span>
                        </button>
                      ))}
                    </div>
                    {logoDataUrl && errorCorrection !== 'H' && (
                      <p className="text-xs text-amber-400/80 bg-amber-400/10 rounded-lg px-3 py-2">
                        Tip: Use High correction when embedding a logo for better scanning reliability.
                      </p>
                    )}
                  </div>
                </>
              )}

              {activeTab === 'history' && (
                <HistoryPanel
                  records={history}
                  onSelect={handleSelectHistory}
                  onDelete={handleDeleteHistory}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800 py-4">
        <p className="text-center text-xs text-slate-700">QR Studio — Generate, customize, and save QR codes</p>
      </footer>
    </div>
  );
}