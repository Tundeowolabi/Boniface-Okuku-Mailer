import React from 'react';
import { Settings as SettingsIcon, Shield, MapPin, User, Mail, Link } from 'lucide-react';
import { CampaignSettings } from '../types';

interface SettingsProps {
  settings: CampaignSettings;
  setSettings: React.Dispatch<React.SetStateAction<CampaignSettings>>;
}

export default function Settings({ settings, setSettings }: SettingsProps) {
  const handleChange = (field: keyof CampaignSettings, value: string) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold text-white">Global Settings</h2>
        <p className="text-slate-400 mt-1">Configure your default campaign metadata and compliance info.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-lg space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-turi-blue" />
            Sender Identity
          </h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Default Sender Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white focus:border-turi-blue outline-none transition-all"
                  placeholder="e.g. Prof. Boniface Okuku"
                  value={settings.senderName}
                  onChange={e => handleChange('senderName', e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Reply-To Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white focus:border-turi-blue outline-none transition-all"
                  placeholder="e.g. support@example.com"
                  value={settings.replyTo}
                  onChange={e => handleChange('replyTo', e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-lg space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5 text-green-400" />
            Compliance (CAN-SPAM)
          </h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Physical Business Address</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <textarea
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white focus:border-turi-blue outline-none transition-all h-24 resize-none"
                  placeholder="Your full physical address..."
                  value={settings.physicalAddress}
                  onChange={e => handleChange('physicalAddress', e.target.value)}
                />
              </div>
              <p className="text-[10px] text-slate-500 italic">Required by law to be included in every marketing email.</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Unsubscribe URL</label>
              <div className="relative">
                <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="url"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white focus:border-turi-blue outline-none transition-all"
                  placeholder="https://example.com/unsubscribe"
                  value={settings.unsubscribeUrl}
                  onChange={e => handleChange('unsubscribeUrl', e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-turi-blue/10 text-turi-blue">
            <SettingsIcon className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-white">Auto-Footer Enabled</h4>
            <p className="text-sm text-slate-400 mt-1">
              Okuku Mailer automatically appends a compliant footer to every email you send. 
              This includes your physical address and a direct unsubscribe link to ensure high deliverability and legal compliance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
