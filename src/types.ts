export interface SMTPServer {
  id: string;
  host: string;
  port: string;
  user: string;
  pass: string;
  dailyLimit: number;
  throttleDelay: number;
  sentToday: number;
  lastUsed: number;
  active: boolean;
}

export interface Contact {
  id: string;
  email: string;
  status: 'pending' | 'sent' | 'failed';
  error?: string;
}

export interface CampaignSettings {
  senderName: string;
  replyTo: string;
  physicalAddress: string;
  unsubscribeUrl: string;
}

export interface CampaignStats {
  total: number;
  sent: number;
  failed: number;
  pending: number;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  subject: string;
  stats: CampaignStats;
}
