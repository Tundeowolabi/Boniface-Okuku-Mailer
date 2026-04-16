import React from 'react';
import { Users, Server, CheckCircle, AlertCircle, TrendingUp, Mail } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { SMTPServer, Contact, HistoryItem } from '../types';

interface DashboardProps {
  smtps: SMTPServer[];
  contacts: Contact[];
  history: HistoryItem[];
}

export default function Dashboard({ smtps, contacts, history }: DashboardProps) {
  const stats = [
    { label: 'Total Contacts', value: contacts.length, icon: Users, color: 'text-blue-400' },
    { label: 'Valid Emails', value: contacts.filter(c => c.status !== 'failed').length, icon: CheckCircle, color: 'text-green-400' },
    { label: 'Active SMTPs', value: smtps.filter(s => s.active).length, icon: Server, color: 'text-turi-blue' },
    { label: 'Campaigns Run', value: history.length, icon: TrendingUp, color: 'text-purple-400' },
  ];

  const chartData = history.slice(-7).map(h => ({
    name: new Date(h.timestamp).toLocaleDateString(undefined, { weekday: 'short' }),
    sent: h.stats.sent,
    failed: h.stats.failed,
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-bold text-white">Dashboard Overview</h2>
        <p className="text-slate-400 mt-1">Real-time performance and delivery analytics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg hover:border-turi-blue/50 transition-colors">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-slate-900/50 ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
            <p className="text-slate-400 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-white mt-1">{stat.value.toLocaleString()}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg">
          <h3 className="text-lg font-bold text-white mb-6">Delivery Trends (Last 7 Campaigns)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Bar dataKey="sent" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="failed" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg">
          <h3 className="text-lg font-bold text-white mb-6">Recent Activity</h3>
          <div className="space-y-4">
            {history.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <Mail className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No campaign history yet.</p>
              </div>
            ) : (
              history.slice(-5).reverse().map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-700/50">
                  <div>
                    <p className="text-sm font-medium text-slate-200 truncate max-w-[200px]">{item.subject}</p>
                    <p className="text-xs text-slate-500">{new Date(item.timestamp).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-turi-blue">{item.stats.sent} sent</p>
                    <p className="text-[10px] text-slate-500">{item.stats.failed} failed</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
