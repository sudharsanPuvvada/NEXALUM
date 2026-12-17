import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// Provide reliable in-memory Storage for Node 26 + jsdom test environments
const createMemoryStorage = (): Storage => {
  let store: Record<string, string> = {};
  return {
    get length() {
      return Object.keys(store).length;
    },
    clear() {
      store = {};
    },
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    key(index: number) {
      return Object.keys(store)[index] ?? null;
    },
    removeItem(key: string) {
      delete store[key];
    },
    setItem(key: string, value: string) {
      store[key] = String(value);
    },
  };
};

const memoryStorage = createMemoryStorage();
Object.defineProperty(window, 'localStorage', { value: memoryStorage, writable: true });
Object.defineProperty(globalThis, 'localStorage', { value: memoryStorage, writable: true });

// Mock ResizeObserver for Recharts ResponsiveContainer in jsdom
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.defineProperty(window, 'ResizeObserver', { value: ResizeObserverMock, writable: true });

// Mock analytics network calls cleanly in jsdom
vi.mock('@vercel/analytics', () => ({
  track: vi.fn(),
}));
vi.mock('@vercel/analytics/react', () => ({
  Analytics: () => null,
}));
vi.mock('@vercel/speed-insights/react', () => ({
  SpeedInsights: () => null,
}));
