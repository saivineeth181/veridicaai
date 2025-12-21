
import { User, LinkData, ChartDataPoint } from '../types';

/**
 * API Service Configuration
 * Set process.env.VITE_USE_REAL_API to 'true' to connect to a real backend.
 * Set process.env.VITE_API_URL to your backend endpoint.
 */
const USE_REAL_API = false; // Simulated env check
const API_BASE_URL = 'https://api.neonlink.io/v1';

// Internal Mock Database to persist data during session
let mockLinks: LinkData[] = [
  { 
    id: '1', 
    originalUrl: 'https://example.com/summer-sale', 
    slug: 'sum24',
    domain: 'neon.link', 
    clicks: 1240, 
    redirectApp: true, 
    createdAt: new Date().toISOString(), 
    active: true,
    tags: ['marketing', 'sale'],
    style: { color: '#00f3ff', icon: '🔥' }
  }
];

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  // --- AUTHENTICATION ---
  async loginWithGoogle(): Promise<User> {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/auth/google`);
      return response.json();
    }
    
    await sleep(1500); // Simulate network latency
    return {
      name: 'Neo Anderson',
      email: 'neo@matrix.com',
      avatar: 'https://picsum.photos/seed/neo/200',
      tier: 'free',
      usage: {
          linksUsed: mockLinks.length,
          linksLimit: 10,
          clicksUsed: 840,
          clicksLimit: 1000,
          aiRequestsUsed: 3,
          aiRequestsLimit: 10
      }
    };
  },

  // --- LINKS ---
  async getLinks(): Promise<LinkData[]> {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/links`);
      return response.json();
    }
    await sleep(800);
    return [...mockLinks];
  },

  async createLink(link: LinkData): Promise<LinkData> {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/links`, {
        method: 'POST',
        body: JSON.stringify(link)
      });
      return response.json();
    }
    await sleep(1000);
    mockLinks = [link, ...mockLinks];
    return link;
  },

  async deleteLink(id: string): Promise<boolean> {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/links/${id}`, { method: 'DELETE' });
      return response.ok;
    }
    await sleep(500);
    mockLinks = mockLinks.filter(l => l.id !== id);
    return true;
  },

  async updateLink(id: string, updates: Partial<LinkData>): Promise<LinkData> {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/links/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates)
      });
      return response.json();
    }
    await sleep(500);
    mockLinks = mockLinks.map(l => l.id === id ? { ...l, ...updates } : l);
    return mockLinks.find(l => l.id === id)!;
  },

  // --- ANALYTICS ---
  async getDashboardAnalytics(timeRange: string): Promise<{
    timeSeries: ChartDataPoint[];
    countries: { name: string; value: number }[];
    os: { name: string; value: number }[];
  }> {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/analytics?range=${timeRange}`);
      return response.json();
    }
    
    await sleep(1200);
    const length = timeRange === '7d' ? 7 : 30;
    return {
      // FIX: Ensure each data point has a 'value' property as required by ChartDataPoint interface
      timeSeries: Array.from({ length }, (_, i) => {
        const clicks = Math.floor(Math.random() * 500) + 100;
        return {
          name: i + 1 + (timeRange === '7d' ? ' Day' : ''),
          clicks: clicks,
          users: Math.floor(Math.random() * 300) + 50,
          value: clicks
        };
      }),
      countries: [
        { name: 'USA', value: 450 },
        { name: 'India', value: 320 },
        { name: 'UK', value: 210 },
        { name: 'Germany', value: 150 },
      ],
      os: [
        { name: 'Windows', value: 45 },
        { name: 'iOS', value: 30 },
        { name: 'Android', value: 15 },
        { name: 'MacOS', value: 10 },
      ]
    };
  }
};
