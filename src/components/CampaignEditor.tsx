import React, { useState } from 'react';
import { Sparkles, ShieldCheck, Send, Info, Wand2, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { SMTPServer, CampaignSettings } from '../types';
import { cn } from '../lib/utils';

// Initialize Gemini AI
const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

interface CampaignEditorProps {
  content: { subject: string; body: string };
  setContent: React.Dispatch<React.SetStateAction<{ subject: string; body: string }>>;
  smtps: SMTPServer[];
  settings: CampaignSettings;
}

export default function CampaignEditor({ content, setContent, smtps, settings }: CampaignEditorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiTone, setAiTone] = useState('Professional');
  const [spamAnalysis, setSpamAnalysis] = useState<{ score: number; suggestions: string[] } | null>(null);
  const [testEmail, setTestEmail] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [selectedSmtp, setSelectedSmtp] = useState(smtps[0]?.id || '');

  const generateAI = async () => {
    if (!ai || !aiPrompt) return;
    setIsGenerating(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: `Write a professional marketing email about "${aiPrompt}" with a ${aiTone} tone. Return only the subject line and the body, separated by a double newline.`,
      });
      
      const text = response.text;
      if (text) {
        const [subject, ...bodyParts] = text.split('\n\n');
        setContent({
          subject: subject.replace('Subject: ', '').trim(),
          body: bodyParts.join('\n\n').trim()
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const analyzeSpam = async () => {
    if (!ai || !content.subject || !content.body) return;
    setIsAnalyzing(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: `Analyze this email for spam triggers and deliverability. Subject: ${content.subject}\nBody: ${content.body}\nReturn a JSON object with "score" (0-100, where 100 is perfect) and "suggestions" (array of strings). Do not include any markdown formatting.`,
      });
      
      const text = response.text?.replace(/```json|```/g, '').trim();
      if (text) {
        setSpamAnalysis(JSON.parse(text));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const sendTest = async () => {
    if (!testEmail || !selectedSmtp) return;
    setIsTesting(true);
    const smtp = smtps.find(s => s.id === selectedSmtp);
    if (!smtp) return;

    try {
      const res = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          smtp,
          email: {
            senderName: settings.senderName,
            replyTo: settings.replyTo,
            to: testEmail,
            subject: `[TEST] ${content.subject}`,
            body: `${content.body}<br><br><hr><p style="font-size: 12px; color: #666;">${settings.physicalAddress}<br><a href="${settings.unsubscribeUrl}">Unsubscribe</a></p>`
          }
        }),
      });
      const data = await res.json();
      if (data.success) alert('Test email sent successfully!');
      else alert('Failed to send test: ' + data.error);
    } catch (error: any) {
      alert('Error: ' + error.message);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold text-white">Campaign Editor</h2>
        <p className="text-slate-400 mt-1">Compose your message and optimize for deliverability.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-lg space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Subject Line</label>
              <input
                type="text"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-turi-blue outline-none transition-all"
                placeholder="Enter email subject..."
                value={content.subject}
                onChange={e => setContent({ ...content, subject: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Body (HTML Supported)</label>
              <textarea
                className="w-full h-96 bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:border-turi-blue outline-none resize-none font-mono text-sm leading-relaxed"
                placeholder="Write your email content here..."
                value={content.body}
                onChange={e => setContent({ ...content, body: e.target.value })}
              />
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-lg">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Send className="w-5 h-5 text-turi-blue" />
              Test Send
            </h3>
            <div className="flex flex-col md:flex-row gap-4">
              <select
                className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:border-turi-blue outline-none"
                value={selectedSmtp}
                onChange={e => setSelectedSmtp(e.target.value)}
              >
                <option value="">Select SMTP Server</option>
                {smtps.map(s => (
                  <option key={s.id} value={s.id}>{s.host} ({s.user})</option>
                ))}
              </select>
              <input
                type="email"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:border-turi-blue outline-none"
                placeholder="Test recipient email..."
                value={testEmail}
                onChange={e => setTestEmail(e.target.value)}
              />
              <button
                onClick={sendTest}
                disabled={isTesting || !testEmail || !selectedSmtp}
                className="bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white px-6 py-2 rounded-xl font-bold transition-all flex items-center gap-2"
              >
                {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Send Test
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-800 border border-turi-blue/20 rounded-2xl p-6 shadow-lg space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-turi-blue" />
              AI Writer
            </h3>
            <div className="space-y-4">
              <textarea
                className="w-full h-24 bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-white focus:border-turi-blue outline-none resize-none"
                placeholder="What is this email about?"
                value={aiPrompt}
                onChange={e => setAiPrompt(e.target.value)}
              />
              <select
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:border-turi-blue outline-none"
                value={aiTone}
                onChange={e => setAiTone(e.target.value)}
              >
                <option>Professional</option>
                <option>Casual</option>
                <option>Urgent</option>
                <option>Friendly</option>
              </select>
              <button
                onClick={generateAI}
                disabled={isGenerating || !aiPrompt}
                className="w-full bg-turi-blue text-slate-900 py-2 rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] transition-all disabled:opacity-50"
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Wand2 className="w-5 h-5" />}
                Generate Draft
              </button>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-lg space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-green-400" />
              Spam Analyzer
            </h3>
            <button
              onClick={analyzeSpam}
              disabled={isAnalyzing || !content.subject}
              className="w-full bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : "Run Analysis"}
            </button>

            {spamAnalysis && (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">Deliverability Score</span>
                  <span className={cn(
                    "text-xl font-bold",
                    spamAnalysis.score > 80 ? "text-green-400" : spamAnalysis.score > 50 ? "text-yellow-400" : "text-red-400"
                  )}>{spamAnalysis.score}/100</span>
                </div>
                <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      "h-full transition-all duration-1000",
                      spamAnalysis.score > 80 ? "bg-green-400" : spamAnalysis.score > 50 ? "bg-yellow-400" : "bg-red-400"
                    )}
                    style={{ width: `${spamAnalysis.score}%` }}
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-500 uppercase">Suggestions</p>
                  {spamAnalysis.suggestions.map((s, i) => (
                    <div key={i} className="flex gap-2 text-xs text-slate-300 bg-slate-900/50 p-2 rounded-lg border border-slate-700/50">
                      <Info className="w-3 h-3 text-turi-blue shrink-0 mt-0.5" />
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
