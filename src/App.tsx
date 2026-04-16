/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SMTPPool from './components/SMTPPool';
import ContactManager from './components/ContactManager';
import CampaignEditor from './components/CampaignEditor';
import Sender from './components/Sender';
import HistoryView from './components/HistoryView';
import Settings from './components/Settings';
import { SMTPServer, Contact, CampaignSettings, HistoryItem } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // State
  const [smtps, setSmtps] = useState<SMTPServer[]>(() => {
    const saved = localStorage.getItem('okuku_smtps');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem('okuku_contacts');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [settings, setSettings] = useState<CampaignSettings>(() => {
    const saved = localStorage.getItem('okuku_settings');
    return saved ? JSON.parse(saved) : {
      senderName: '',
      replyTo: '',
      physicalAddress: '',
      unsubscribeUrl: ''
    };
  });
  
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('okuku_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [campaignContent, setCampaignContent] = useState(() => {
    const saved = localStorage.getItem('okuku_campaign');
    return saved ? JSON.parse(saved) : { subject: '', body: '' };
  });

  // Persistence
  useEffect(() => {
    localStorage.setItem('okuku_smtps', JSON.stringify(smtps));
  }, [smtps]);

  useEffect(() => {
    localStorage.setItem('okuku_contacts', JSON.stringify(contacts));
  }, [contacts]);

  useEffect(() => {
    localStorage.setItem('okuku_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('okuku_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('okuku_campaign', JSON.stringify(campaignContent));
  }, [campaignContent]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard smtps={smtps} contacts={contacts} history={history} />;
      case 'smtp':
        return <SMTPPool smtps={smtps} setSmtps={setSmtps} />;
      case 'contacts':
        return <ContactManager contacts={contacts} setContacts={setContacts} />;
      case 'campaign':
        return <CampaignEditor content={campaignContent} setContent={setCampaignContent} smtps={smtps} settings={settings} />;
      case 'sender':
        return <Sender smtps={smtps} setSmtps={setSmtps} contacts={contacts} setContacts={setContacts} settings={settings} content={campaignContent} setHistory={setHistory} />;
      case 'history':
        return <HistoryView history={history} setHistory={setHistory} />;
      case 'settings':
        return <Settings settings={settings} setSettings={setSettings} />;
      default:
        return <Dashboard smtps={smtps} contacts={contacts} history={history} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-900 text-slate-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {renderContent()}
      </main>
    </div>
  );
}
