import React from 'react';
import { History as HistoryIcon, Trash2, Calendar, Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { HistoryItem } from '../types';
import { formatTimestamp } from '../lib/utils';

interface HistoryViewProps {
  history: HistoryItem[];
  setHistory: React.Dispatch<React.SetStateAction<HistoryItem[]>>;
}

export default function HistoryView({ history, setHistory }: HistoryViewProps) {
  const clearHistory = () => {
    if (confirm('Are you sure you want to clear all history?')) {
      setHistory([]);
    }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Campaign History</h2>
          <p className="text-slate-400 mt-1">Review your past email marketing performance.</p>
        </div>
        <button
          onClick={clearHistory}
          className="bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all border border-red-500/20"
        >
          <Trash2 className="w-5 h-5" />
          Clear History
        </button>
      </div>

      <div className="space-y-4">
        {history.length === 0 ? (
          <div className="py-20 text-center bg-slate-800/50 border-2 border-dashed border-slate-700 rounded-3xl">
            <HistoryIcon className="w-16 h-16 mx-auto mb-4 text-slate-600" />
            <h3 className="text-xl font-bold text-slate-400">No History Found</h3>
            <p className="text-slate-500 mt-2">Your completed campaigns will appear here.</p>
          </div>
        ) : (
          history.slice().reverse().map((item) => (
            <div key={item.id} className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg hover:border-turi-blue/30 transition-all group">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-slate-900/50 text-turi-blue group-hover:scale-110 transition-transform">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-lg">{item.subject}</h4>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <Calendar className="w-3 h-3" />
                        {formatTimestamp(item.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-8 md:gap-12">
                  <div className="text-center">
                    <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Total</p>
                    <p className="text-lg font-bold text-white">{item.stats.total}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] uppercase text-green-500 font-bold mb-1">Sent</p>
                    <p className="text-lg font-bold text-green-400 flex items-center justify-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      {item.stats.sent}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] uppercase text-red-500 font-bold mb-1">Failed</p>
                    <p className="text-lg font-bold text-red-400 flex items-center justify-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {item.stats.failed}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
