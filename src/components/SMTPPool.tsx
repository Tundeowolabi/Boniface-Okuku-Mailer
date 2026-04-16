import React, { useState } from 'react';
import { Plus, Trash2, Check, AlertCircle, Server, ShieldCheck, ShieldAlert, Edit3 } from 'lucide-react';
import { SMTPServer } from '../types';
import { cn } from '../lib/utils';

interface SMTPPoolProps {
  smtps: SMTPServer[];
  setSmtps: React.Dispatch<React.SetStateAction<SMTPServer[]>>;
}

export default function SMTPPool({ smtps, setSmtps }: SMTPPoolProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [newSmtp, setNewSmtp] = useState<Partial<SMTPServer>>({
    host: '',
    port: '587',
    user: '',
    pass: '',
    dailyLimit: 500,
    throttleDelay: 5,
    active: true
  });

  const handleAdd = () => {
    if (!newSmtp.host || !newSmtp.user || !newSmtp.pass) return;
    const smtp: SMTPServer = {
      id: Math.random().toString(36).substr(2, 9),
      host: newSmtp.host!,
      port: newSmtp.port!,
      user: newSmtp.user!,
      pass: newSmtp.pass!,
      dailyLimit: newSmtp.dailyLimit || 500,
      throttleDelay: newSmtp.throttleDelay || 5,
      sentToday: 0,
      lastUsed: 0,
      active: true,
    };
    setSmtps([...smtps, smtp]);
    setIsAdding(false);
    setNewSmtp({ host: '', port: '587', user: '', pass: '', dailyLimit: 500, throttleDelay: 5, active: true });
  };

  const removeSmtp = (id: string) => {
    setSmtps(smtps.filter(s => s.id !== id));
  };

  const toggleActive = (id: string) => {
    setSmtps(smtps.map(s => s.id === id ? { ...s, active: !s.active } : s));
  };

  const updateLimit = (id: string, limit: number) => {
    setSmtps(smtps.map(s => s.id === id ? { ...s, dailyLimit: limit } : s));
  };

  const updateDelay = (id: string, delay: number) => {
    setSmtps(smtps.map(s => s.id === id ? { ...s, throttleDelay: delay } : s));
  };

  const testConnection = async (smtp: SMTPServer) => {
    setTestingId(smtp.id);
    try {
      const res = await fetch('/api/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ smtp }),
      });
      const data = await res.json();
      if (data.success) {
        alert('Connection successful!');
      } else {
        alert('Connection failed: ' + data.error);
      }
    } catch (error: any) {
      alert('Error: ' + error.message);
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">SMTP Rotation Pool</h2>
          <p className="text-slate-400 mt-1">Manage your outgoing mail servers and limits.</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="bg-turi-blue hover:bg-turi-blue/90 text-slate-900 px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all"
        >
          <Plus className="w-5 h-5" />
          Add Server
        </button>
      </div>

      {isAdding && (
        <div className="bg-slate-800 border border-turi-blue/30 p-6 rounded-2xl shadow-xl space-y-4">
          <h3 className="text-lg font-bold text-white mb-4">New SMTP Configuration</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="SMTP Host (e.g. smtp.gmail.com)"
              className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:border-turi-blue outline-none"
              value={newSmtp.host}
              onChange={e => setNewSmtp({ ...newSmtp, host: e.target.value })}
            />
            <input
              type="text"
              placeholder="Port (587 or 465)"
              className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:border-turi-blue outline-none"
              value={newSmtp.port}
              onChange={e => setNewSmtp({ ...newSmtp, port: e.target.value })}
            />
            <input
              type="text"
              placeholder="Username / Email"
              className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:border-turi-blue outline-none"
              value={newSmtp.user}
              onChange={e => setNewSmtp({ ...newSmtp, user: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password / App Password"
              className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:border-turi-blue outline-none"
              value={newSmtp.pass}
              onChange={e => setNewSmtp({ ...newSmtp, pass: e.target.value })}
            />
            <input
              type="number"
              placeholder="Daily Limit"
              className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:border-turi-blue outline-none"
              value={newSmtp.dailyLimit}
              onChange={e => setNewSmtp({ ...newSmtp, dailyLimit: parseInt(e.target.value) })}
            />
            <input
              type="number"
              placeholder="Throttle Delay (sec)"
              className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:border-turi-blue outline-none"
              value={newSmtp.throttleDelay}
              onChange={e => setNewSmtp({ ...newSmtp, throttleDelay: parseInt(e.target.value) })}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button onClick={() => setIsAdding(false)} className="px-4 py-2 text-slate-400 hover:text-white text-sm">Cancel</button>
            <button onClick={handleAdd} className="bg-turi-blue text-slate-900 px-6 py-2 rounded-lg font-bold text-sm">Save Server</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {smtps.map((smtp) => (
          <div key={smtp.id} className={cn(
            "bg-slate-800 border p-6 rounded-2xl shadow-lg transition-all",
            smtp.active ? "border-slate-700" : "border-red-900/30 opacity-60"
          )}>
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "p-3 rounded-xl bg-slate-900/50",
                  smtp.active ? "text-turi-blue" : "text-slate-500"
                )}>
                  <Server className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-white">{smtp.host}</h4>
                  <p className="text-xs text-slate-400">{smtp.user}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => testConnection(smtp)}
                  disabled={testingId === smtp.id}
                  className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 transition-colors"
                  title="Test Connection"
                >
                  {testingId === smtp.id ? (
                    <div className="w-5 h-5 border-2 border-turi-blue border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <ShieldCheck className="w-5 h-5" />
                  )}
                </button>
                <button
                  onClick={() => toggleActive(smtp.id)}
                  className={cn(
                    "p-2 rounded-lg transition-colors",
                    smtp.active ? "text-green-400 hover:bg-green-400/10" : "text-red-400 hover:bg-red-400/10"
                  )}
                >
                  {smtp.active ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => removeSmtp(smtp.id)}
                  className="p-2 hover:bg-red-500/10 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
                <p className="text-[10px] uppercase text-slate-500 font-bold mb-1 flex items-center gap-1">
                  <Edit3 className="w-3 h-3" /> Daily Limit
                </p>
                <input
                  type="number"
                  className="bg-transparent text-white font-bold w-full outline-none"
                  value={smtp.dailyLimit}
                  onChange={e => updateLimit(smtp.id, parseInt(e.target.value))}
                />
                <div className="mt-2 h-1 bg-slate-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-turi-blue" 
                    style={{ width: `${Math.min(100, (smtp.sentToday / smtp.dailyLimit) * 100)}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">{smtp.sentToday} / {smtp.dailyLimit} sent</p>
              </div>
              <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
                <p className="text-[10px] uppercase text-slate-500 font-bold mb-1 flex items-center gap-1">
                  <Edit3 className="w-3 h-3" /> Delay (sec)
                </p>
                <input
                  type="number"
                  className="bg-transparent text-white font-bold w-full outline-none"
                  value={smtp.throttleDelay}
                  onChange={e => updateDelay(smtp.id, parseInt(e.target.value))}
                />
              </div>
            </div>
          </div>
        ))}

        {smtps.length === 0 && !isAdding && (
          <div className="lg:col-span-2 py-20 text-center bg-slate-800/50 border-2 border-dashed border-slate-700 rounded-3xl">
            <Server className="w-16 h-16 mx-auto mb-4 text-slate-600" />
            <h3 className="text-xl font-bold text-slate-400">No SMTP Servers Added</h3>
            <p className="text-slate-500 mt-2">Add your first SMTP server to start sending campaigns.</p>
            <button
              onClick={() => setIsAdding(true)}
              className="mt-6 bg-slate-700 hover:bg-slate-600 text-white px-6 py-2 rounded-xl font-bold transition-all"
            >
              Add Server Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
