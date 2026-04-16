import React, { useState, useRef } from 'react';
import { Upload, Trash2, UserPlus, CheckCircle, AlertCircle, FileText, Download, RotateCcw } from 'lucide-react';
import Papa from 'papaparse';
import { Contact } from '../types';
import { cn, validateEmail } from '../lib/utils';

interface ContactManagerProps {
  contacts: Contact[];
  setContacts: React.Dispatch<React.SetStateAction<Contact[]>>;
}

export default function ContactManager({ contacts, setContacts }: ContactManagerProps) {
  const [bulkText, setBulkText] = useState('');
  const [isBulkMode, setIsBulkMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      complete: (results) => {
        const newContacts: Contact[] = results.data
          .flat()
          .filter((email: any) => typeof email === 'string' && validateEmail(email.trim()))
          .map((email: any) => ({
            id: Math.random().toString(36).substr(2, 9),
            email: email.trim(),
            status: 'pending'
          }));
        
        setContacts(prev => [...prev, ...newContacts]);
        if (fileInputRef.current) fileInputRef.current.value = '';
      },
      header: false
    });
  };

  const handleBulkAdd = () => {
    const emails = bulkText.split(/[\n,;]/);
    const newContacts: Contact[] = emails
      .map(e => e.trim())
      .filter(e => validateEmail(e))
      .map(email => ({
        id: Math.random().toString(36).substr(2, 9),
        email,
        status: 'pending'
      }));

    setContacts(prev => [...prev, ...newContacts]);
    setBulkText('');
    setIsBulkMode(false);
  };

  const removeContact = (id: string) => {
    setContacts(contacts.filter(c => c.id !== id));
  };

  const clearAll = () => {
    if (confirm('Are you sure you want to clear all contacts?')) {
      setContacts([]);
    }
  };

  const resetStatus = () => {
    setContacts(contacts.map(c => ({ ...c, status: 'pending', error: undefined })));
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Contact Management</h2>
          <p className="text-slate-400 mt-1">Import and organize your target audience.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={resetStatus}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all border border-slate-700"
          >
            <RotateCcw className="w-5 h-5" />
            Reset Status
          </button>
          <button
            onClick={clearAll}
            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all border border-red-500/20"
          >
            <Trash2 className="w-5 h-5" />
            Clear All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-slate-800 border-2 border-dashed border-slate-700 hover:border-turi-blue/50 p-8 rounded-2xl cursor-pointer transition-all group text-center"
        >
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv,.txt" className="hidden" />
          <div className="w-16 h-16 bg-slate-900/50 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform text-turi-blue">
            <Upload className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">Upload CSV or TXT</h3>
          <p className="text-slate-500 text-sm mt-2">Drag and drop or click to browse files.</p>
        </div>

        <div 
          onClick={() => setIsBulkMode(true)}
          className="bg-slate-800 border-2 border-dashed border-slate-700 hover:border-turi-blue/50 p-8 rounded-2xl cursor-pointer transition-all group text-center"
        >
          <div className="w-16 h-16 bg-slate-900/50 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform text-purple-400">
            <UserPlus className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">Bulk Copy-Paste</h3>
          <p className="text-slate-500 text-sm mt-2">Paste a list of emails separated by commas or lines.</p>
        </div>
      </div>

      {isBulkMode && (
        <div className="bg-slate-800 border border-turi-blue/30 p-6 rounded-2xl shadow-xl space-y-4">
          <h3 className="text-lg font-bold text-white">Paste Emails</h3>
          <textarea
            className="w-full h-40 bg-slate-900 border border-slate-700 rounded-xl p-4 text-sm focus:border-turi-blue outline-none resize-none"
            placeholder="email1@example.com, email2@example.com..."
            value={bulkText}
            onChange={e => setBulkText(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            <button onClick={() => setIsBulkMode(false)} className="px-4 py-2 text-slate-400 hover:text-white text-sm">Cancel</button>
            <button onClick={handleBulkAdd} className="bg-turi-blue text-slate-900 px-6 py-2 rounded-lg font-bold text-sm">Add Contacts</button>
          </div>
        </div>
      )}

      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-700 flex items-center justify-between">
          <h3 className="font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-turi-blue" />
            Contact List ({contacts.length})
          </h3>
        </div>
        <div className="max-h-[500px] overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-900/50 sticky top-0">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {contacts.map((contact) => (
                <tr key={contact.id} className="hover:bg-slate-700/20 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-300 font-medium">{contact.email}</td>
                  <td className="px-6 py-4">
                    <div className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase",
                      contact.status === 'sent' ? "bg-green-500/10 text-green-400" :
                      contact.status === 'failed' ? "bg-red-500/10 text-red-400" :
                      "bg-slate-700/50 text-slate-400"
                    )}>
                      {contact.status === 'sent' && <CheckCircle className="w-3 h-3" />}
                      {contact.status === 'failed' && <AlertCircle className="w-3 h-3" />}
                      {contact.status}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => removeContact(contact.id)}
                      className="text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {contacts.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-20 text-center text-slate-500">
                    No contacts found. Upload a file or paste emails to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
