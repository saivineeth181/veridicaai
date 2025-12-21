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
  },
  { 
    id: '2', 
    originalUrl: 'https://github.com/neon-link/docs', 
    slug: 'docs',
    domain: 'neon.link', 
    clicks: 842, 
    redirectApp: false, 
    createdAt: new Date().toISOString(), 
    active: true,
    tags: ['dev', 'opensource'],
    style: { color: '#bc13fe', icon: '📚' }
  },
  { 
    id: '3', 
    originalUrl: 'https://twitter.com/product-launch', 
    slug: 'launch',
    domain: 'neon.link', 
    clicks: 2105, 
    redirectApp: true, 
    createdAt: new Date().toISOString(), 
    active: true,
    tags: ['viral', 'social'],
    style: { color: '#0aff00', icon: '🚀' }
  },
  { id: '4', originalUrl: 'https://youtube.com', slug: 'yt', domain: 'neon.link', clicks: 4500, redirectApp: true, createdAt: new Date().toISOString(), active: true, style: { color: '#FF0000', icon: '📺' } },
  { id: '5', originalUrl: 'https://instagram.com', slug: 'ig', domain: 'neon.link', clicks: 7200, redirectApp: true, createdAt: new Date().toISOString(), active: true, style: { color: '#E1306C', icon: '📸' } },
  { id: '6', originalUrl: 'https://linkedin.com', slug: 'li', domain: 'neon.link', clicks: 1100, redirectApp: true, createdAt: new Date().toISOString(), active: true, style: { color: '#0077B5', icon: '💼' } },
  { id: '7', originalUrl: 'https://facebook.com', slug: 'fb', domain: 'neon.link', clicks: 650, redirectApp: true, createdAt: new Date().toISOString(), active: true, style: { color: '#1877F2', icon: '👥' } },
  { id: '8', originalUrl: 'https://tiktok.com', slug: 'tk', domain: 'neon.link', clicks: 5400, redirectApp: true, createdAt: new Date().toISOString(), active: true, style: { color: '#000000', icon: '🎵' } },
  { id: '9', originalUrl: 'https://reddit.com', slug: 'rd', domain: 'neon.link', clicks: 2300, redirectApp: true, createdAt: new Date().toISOString(), active: true, style: { color: '#FF4500', icon: '🤖' } },
  { id: '10', originalUrl: 'https://discord.com', slug: 'ds', domain: 'neon.link', clicks: 1800, redirectApp: true, createdAt: new Date().toISOString(), active: true, style: { color: '#5865F2', icon: '💬' } },
  { id: '11', originalUrl: 'https://slack.com', slug: 'sl', domain: 'neon.link', clicks: 400, redirectApp: true, createdAt: new Date().toISOString(), active: true, style: { color: '#4A154B', icon: '🤝' } }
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
      tier: 'paid',
      usage: {
          linksUsed: mockLinks.length,
          linksLimit: 1000,
          clicksUsed: mockLinks.reduce((a, b) => a + b.clicks, 0),
          clicksLimit: 100000,
          aiRequestsUsed: 4,
          aiRequestsLimit: 1000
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
    const length = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
    return {
      timeSeries: Array.from({ length }, (_, i) => {
        const clicks = Math.floor(Math.random() * 800) + 200;
        return {
          name: i + 1 + (timeRange === '7d' ? ' Day' : ''),
          clicks: clicks,
          users: Math.floor(clicks * 0.7),
          value: clicks
        };
      }),
      countries: [
        { name: 'USA', value: 8400 },
        { name: 'India', value: 5200 },
        { name: 'UK', value: 4100 },
        { name: 'Germany', value: 2500 },
        { name: 'Brazil', value: 1800 },
      ],
      os: [
        { name: 'iOS', value: 4500 },
        { name: 'Android', value: 3800 },
        { name: 'Windows', value: 1200 },
        { name: 'MacOS', value: 900 },
        { name: 'Linux', value: 400 },
      ]
    };
  }
};
