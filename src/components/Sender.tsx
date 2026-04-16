import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Server, Mail, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { SMTPServer, Contact, CampaignSettings, HistoryItem } from '../types';
import { cn } from '../lib/utils';

interface SenderProps {
  smtps: SMTPServer[];
  setSmtps: React.Dispatch<React.SetStateAction<SMTPServer[]>>;
  contacts: Contact[];
  setContacts: React.Dispatch<React.SetStateAction<Contact[]>>;
  settings: CampaignSettings;
  content: { subject: string; body: string };
  setHistory: React.Dispatch<React.SetStateAction<HistoryItem[]>>;
}

export default function Sender({ smtps, setSmtps, contacts, setContacts, settings, content, setHistory }: SenderProps) {
  const [isSending, setIsSending] = useState(false);
  const [currentSmtpIndex, setCurrentSmtpIndex] = useState(0);
  const [logs, setLogs] = useState<{ msg: string; type: 'info' | 'success' | 'error' }[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  
  const sendingRef = useRef(false);
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const addLog = (msg: string, type: 'info' | 'success' | 'error' = 'info') => {
    setLogs(prev => [...prev.slice(-49), { msg, type }]);
  };

  const startCampaign = async () => {
    if (smtps.filter(s => s.active).length === 0) {
      addLog('No active SMTP servers found!', 'error');
      return;
    }
    const pending = contacts.filter(c => c.status === 'pending');
    if (pending.length === 0) {
      addLog('No pending contacts to send to!', 'error');
      return;
    }
    if (!content.subject || !content.body) {
      addLog('Campaign content is empty!', 'error');
      return;
    }

    setIsSending(true);
    setIsPaused(false);
    sendingRef.current = true;
    addLog('Campaign started...', 'info');
    
    processNext();
  };

  const processNext = async () => {
    if (!sendingRef.current) return;

    // Get fresh state of contacts
    const currentContacts = JSON.parse(localStorage.getItem('okuku_contacts') || '[]');
    const pendingContacts = currentContacts.filter((c: any) => c.status === 'pending');
    
    if (pendingContacts.length === 0) {
      finishCampaign();
      return;
    }

    const contact = pendingContacts[0];
    
    // Find next available SMTP (Round Robin)
    let smtp: SMTPServer | null = null;
    let attempts = 0;
    let nextSmtpIdx = currentSmtpIndex;

    while (attempts < smtps.length) {
      const candidate = smtps[nextSmtpIdx];
      if (candidate.active && candidate.sentToday < candidate.dailyLimit) {
        smtp = candidate;
        setCurrentSmtpIndex((nextSmtpIdx + 1) % smtps.length);
        break;
      }
      nextSmtpIdx = (nextSmtpIdx + 1) % smtps.length;
      attempts++;
    }

    if (!smtp) {
      addLog('All SMTP servers have reached their daily limit or are inactive!', 'error');
      setIsSending(false);
      sendingRef.current = false;
      return;
    }

    addLog(`Sending to ${contact.email} via ${smtp.host}...`, 'info');

    try {
      const footer = `<br><br><hr><p style="font-size: 12px; color: #666;">${settings.physicalAddress}<br><a href="${settings.unsubscribeUrl}">Unsubscribe</a></p>`;
      const res = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          smtp,
          email: {
            senderName: settings.senderName,
            replyTo: settings.replyTo,
            to: contact.email,
            subject: content.subject,
            body: content.body + footer
          }
        }),
      });

      const data = await res.json();

      if (data.success) {
        updateContactStatus(contact.id, 'sent');
        updateSmtpStats(smtp.id);
        addLog(`Successfully sent to ${contact.email}`, 'success');
      } else {
        updateContactStatus(contact.id, 'failed', data.error);
        addLog(`Failed to send to ${contact.email}: ${data.error}`, 'error');
      }
    } catch (error: any) {
      updateContactStatus(contact.id, 'failed', error.message);
      addLog(`Error sending to ${contact.email}: ${error.message}`, 'error');
    }

    const delay = (smtp.throttleDelay || 5) * 1000;
    setTimeout(() => {
      if (sendingRef.current) processNext();
    }, delay);
  };

  const updateContactStatus = (id: string, status: 'sent' | 'failed', error?: string) => {
    setContacts(prev => {
      const updated = prev.map(c => c.id === id ? { ...c, status, error } : c);
      localStorage.setItem('okuku_contacts', JSON.stringify(updated));
      return updated;
    });
  };

  const updateSmtpStats = (id: string) => {
    setSmtps(prev => {
      const updated = prev.map(s => s.id === id ? { ...s, sentToday: s.sentToday + 1, lastUsed: Date.now() } : s);
      localStorage.setItem('okuku_smtps', JSON.stringify(updated));
      return updated;
    });
  };

  const finishCampaign = () => {
    setIsSending(false);
    sendingRef.current = false;
    addLog('Campaign finished!', 'success');
    
    const stats = {
      total: contacts.length,
      sent: contacts.filter(c => c.status === 'sent').length,
      failed: contacts.filter(c => c.status === 'failed').length,
      pending: contacts.filter(c => c.status === 'pending').length,
    };

    setHistory(prev => {
      const updated = [...prev, {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        subject: content.subject,
        stats
      }];
      localStorage.setItem('okuku_history', JSON.stringify(updated));
      return updated;
    });
  };

  const pauseCampaign = () => {
    setIsPaused(true);
    sendingRef.current = false;
    addLog('Campaign paused.', 'info');
  };

  const resumeCampaign = () => {
    setIsPaused(false);
    sendingRef.current = true;
    addLog('Campaign resumed.', 'info');
    processNext();
  };

  const stats = {
    total: contacts.length,
    sent: contacts.filter(c => c.status === 'sent').length,
    failed: contacts.filter(c => c.status === 'failed').length,
    pending: contacts.filter(c => c.status === 'pending').length,
  };

  const progress = stats.total > 0 ? ((stats.sent + stats.failed) / stats.total) * 100 : 0;

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Sending Engine</h2>
          <p className="text-slate-400 mt-1">Monitor your campaign progress in real-time.</p>
        </div>
        <div className="flex gap-3">
          {!isSending ? (
            <button
              onClick={startCampaign}
              className="bg-turi-blue hover:bg-turi-blue/90 text-slate-900 px-6 py-2 rounded-xl font-bold flex items-center gap-2 transition-all"
            >
              <Play className="w-5 h-5" />
              Start Campaign
            </button>
          ) : isPaused ? (
            <button
              onClick={resumeCampaign}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 transition-all"
            >
              <Play className="w-5 h-5" />
              Resume
            </button>
          ) : (
            <button
              onClick={pauseCampaign}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 transition-all"
            >
              <Pause className="w-5 h-5" />
              Pause
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Target Audience</p>
          <h3 className="text-2xl font-bold text-white">{stats.total}</h3>
        </div>
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg">
          <p className="text-green-400 text-xs font-bold uppercase tracking-wider mb-1">Sent Successfully</p>
          <h3 className="text-2xl font-bold text-white">{stats.sent}</h3>
        </div>
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg">
          <p className="text-red-400 text-xs font-bold uppercase tracking-wider mb-1">Failed / Pending</p>
          <h3 className="text-2xl font-bold text-white">{stats.failed} / {stats.pending}</h3>
        </div>
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg">
          <p className="text-turi-blue text-xs font-bold uppercase tracking-wider mb-1">Active SMTP Pool</p>
          <h3 className="text-2xl font-bold text-white">{smtps.filter(s => s.active).length}</h3>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-lg space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-bold">
            <span className="text-slate-400">Overall Progress</span>
            <span className="text-turi-blue">{Math.round(progress)}%</span>
          </div>
          <div className="h-4 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
            <div 
              className={cn(
                "h-full bg-turi-blue transition-all duration-500",
                isSending && !isPaused && "animate-stripes"
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Live Activity Log</h3>
            <div className="bg-slate-900 border border-slate-700 rounded-xl h-80 overflow-y-auto p-4 font-mono text-xs space-y-2">
              {logs.map((log, i) => (
                <div key={i} className={cn(
                  "flex gap-2",
                  log.type === 'success' ? "text-green-400" : log.type === 'error' ? "text-red-400" : "text-slate-400"
                )}>
                  <span className="opacity-30">[{new Date().toLocaleTimeString()}]</span>
                  <span>{log.msg}</span>
                </div>
              ))}
              {logs.length === 0 && <p className="text-slate-600 italic">Waiting for campaign start...</p>}
              <div ref={logsEndRef} />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Current Server</h3>
            <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 flex flex-col items-center justify-center text-center space-y-4">
              {isSending && !isPaused ? (
                <>
                  <div className="p-4 rounded-2xl bg-turi-blue/10 text-turi-blue animate-pulse">
                    <Server className="w-10 h-10" />
                  </div>
                  <div>
                    <p className="text-white font-bold">{smtps[currentSmtpIndex]?.host}</p>
                    <p className="text-xs text-slate-500">{smtps[currentSmtpIndex]?.user}</p>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-turi-blue uppercase tracking-widest">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Rotating...
                  </div>
                </>
              ) : (
                <>
                  <div className="p-4 rounded-2xl bg-slate-800 text-slate-600">
                    <Server className="w-10 h-10" />
                  </div>
                  <p className="text-slate-500 text-sm">Engine Idle</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
