import { Clock, Trash2, ExternalLink } from 'lucide-react';
import type { QrCodeRecord } from '../lib/supabase';

interface Props {
  records: QrCodeRecord[];
  onSelect: (record: QrCodeRecord) => void;
  onDelete: (id: string) => void;
}

export function HistoryPanel({ records, onSelect, onDelete }: Props) {
  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Clock size={28} className="text-slate-600 mb-3" />
        <p className="text-sm text-slate-500">No QR codes generated yet</p>
        <p className="text-xs text-slate-600 mt-1">Your history will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {records.map((r) => (
        <div
          key={r.id}
          className="group flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 transition-colors"
        >
          <div
            className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold"
            style={{ backgroundColor: r.bg_color, color: r.fg_color, border: `2px solid ${r.fg_color}20` }}
          >
            QR
          </div>

          <div className="flex-1 min-w-0">
            {r.label && <p className="text-sm font-medium text-slate-200 truncate">{r.label}</p>}
            <p className={`text-xs truncate ${r.label ? 'text-slate-500' : 'text-slate-300'}`}>{r.content}</p>
            <p className="text-xs text-slate-600 mt-0.5">
              {new Date(r.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              {r.has_logo && <span className="ml-2 text-sky-500">• logo</span>}
            </p>
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onSelect(r)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-sky-400/10 transition-colors"
              title="Load"
            >
              <ExternalLink size={14} />
            </button>
            <button
              onClick={() => onDelete(r.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}