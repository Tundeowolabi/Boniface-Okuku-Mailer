import React from 'react';
import { LayoutDashboard, Server, Users, Mail, Settings as SettingsIcon, History, Send } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'smtp', label: 'SMTP Accounts', icon: Server },
    { id: 'contacts', label: 'Contacts', icon: Users },
    { id: 'campaign', label: 'Campaign Editor', icon: Mail },
    { id: 'sender', label: 'Sending Engine', icon: Send },
    { id: 'history', label: 'History', icon: History },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-bold text-turi-blue flex items-center gap-2">
          <Mail className="w-6 h-6" />
          <span>Okuku Mailer</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Professional SMTP Suite</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-sm font-medium",
              activeTab === item.id
                ? "bg-turi-blue/10 text-turi-blue border border-turi-blue/20"
                : "text-slate-400 hover:bg-slate-700/50 hover:text-slate-200"
            )}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </button>
        ))}
      </nav>
      
      <div className="p-4 border-t border-slate-700">
        <div className="bg-slate-900/50 rounded-lg p-3">
          <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Status</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-slate-300">System Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}
