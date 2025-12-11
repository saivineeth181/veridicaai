
export interface LinkStyle {
  color: string;
  icon: string;
}

export interface SocialPost {
  platform: 'Twitter' | 'LinkedIn' | 'Instagram';
  content: string;
}

export interface LinkInsights {
  viralScore: number;
  sentiment: 'Positive' | 'Negative' | 'Neutral' | 'Urgent' | 'Exciting';
  predictedCTR: string;
  reason: string;
  safetyStatus: 'Safe' | 'Suspicious' | 'Malicious';
  summary: string;
  socialPosts: SocialPost[];
}

export interface LinkData {
  id: string;
  originalUrl: string;
  slug: string;
  domain?: string;
  clicks: number;
  redirectApp: boolean;
  createdAt: string;
  tags?: string[];
  active: boolean;
  expiresAt?: string;
  style?: LinkStyle;
  insights?: LinkInsights; // Optional persistence
}

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: any;
}

export interface FilterState {
  timeRange: '7d' | '30d' | '90d';
  country: string;
  os: string;
}

export enum UserRole {
  GUEST = 'guest',
  USER = 'user',
  ADMIN = 'admin'
}

export interface User {
  name: string;
  email: string;
  avatar: string;
  tier: 'free' | 'paid';
  usage: {
    linksUsed: number;
    linksLimit: number;
    clicksUsed: number;
    clicksLimit: number; // e.g., 1000 for free
    aiRequestsUsed: number;
    aiRequestsLimit: number;
  };
}
