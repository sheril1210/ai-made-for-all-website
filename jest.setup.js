// Learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom'
import { axe, toHaveNoViolations } from 'jest-axe'

expect.extend(toHaveNoViolations)

// Mock environment variables for tests
process.env.NEXT_PUBLIC_SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://test-project.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRlc3QtcHJvamVjdCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNjQ1MTkyMDAwLCJleHAiOjE5NjA3NjgwMDB9.test-anon-key'

// Mock global fetch
global.fetch = jest.fn(() =>
    Promise.resolve({
        json: () => Promise.resolve({}),
        ok: true,
        text: () => Promise.resolve(''),
        blob: () => Promise.resolve(new Blob()),
        headers: new Headers(),
        status: 200,
        statusText: 'OK',
    })
);

// Mock localStorage for Supabase Auth and other client-side storage
const localStorageMock = (function() {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => store[key] = value.toString(),
    removeItem: (key) => delete store[key],
    clear: () => store = {}
  };
})();
Object.defineProperty(global, 'localStorage', { value: localStorageMock });

// Global Supabase Mock (Story 11.2) - Unblocks tests that don't mock it locally
jest.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: {
      getSession: jest.fn().mockResolvedValue({ data: { session: null }, error: null }),
      getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
      signInWithPassword: jest.fn().mockResolvedValue({ data: { user: {} }, error: null }),
      signOut: jest.fn().mockResolvedValue({ error: null }),
      onAuthStateChange: jest.fn().mockReturnValue({ data: { subscription: { unsubscribe: jest.fn() } } }),
    },
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: null, error: null }),
      maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
    }),
  },
}), { virtual: true });

// Mock Next.js cookies (necessary for server components/actions in tests)
jest.mock('next/headers', () => ({
  cookies: () => ({
    get: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
  }),
}));


// Mock ResizeObserver for Radix UI
global.ResizeObserver = class ResizeObserver {
    observe() { }
    unobserve() { }
    disconnect() { }
};

// Global Mocks for Common Contexts and Hooks (Story 11.2 Fix)
// Fixes widespread "must be used within Provider" errors in unit tests

// Accessibility Context
jest.mock('@/contexts/AccessibilityContext', () => ({
    useAccessibility: () => ({
        settings: { reducedMotion: false, highContrast: false },
        updateSettings: jest.fn(),
    }),
    useAccessibilitySafe: () => ({
        settings: { reducedMotion: false, highContrast: false },
        updateSettings: jest.fn(),
        resetSettings: jest.fn(),
        isSyncing: false,
    }),
    AccessibilityProvider: ({ children }) => children,
}), { virtual: true });

// Auth Context fallback
jest.mock('@/contexts/auth', () => ({
    useAuth: () => ({ 
        user: { id: 'test-user-id', email: 'test@example.com', role: 'student' },
        loading: false,
        signOut: jest.fn(),
        signInWithPassword: jest.fn(),
    }),
    AuthProvider: ({ children }) => children,
}), { virtual: true });

// Admin Analytics Hook (Layer 2)
jest.mock('@/hooks/analytics/useAdminAnalytics', () => ({
    useAdminPlatformAnalytics: () => ({ data: null, isLoading: false, refetch: jest.fn() }),
    useAdminCourseAnalytics: () => ({ data: [], isLoading: false, refetch: jest.fn() }),
    useAdminUserGrowthTrends: () => ({ data: [], isLoading: false, refetch: jest.fn() }),
    useAdminEngagementMetrics: () => ({ data: null, isLoading: false, refetch: jest.fn() }),
    useAdminDreyfusDistribution: () => ({ data: [], isLoading: false, refetch: jest.fn() }),
    useAdminDreyfusAdvancementTrends: () => ({ data: [], isLoading: false, refetch: jest.fn() }),
    useAdminCertificateTrends: () => ({ data: [], isLoading: false, refetch: jest.fn() }),
    useAdminAssessmentMetrics: () => ({ data: null, isLoading: false, refetch: jest.fn() }),
    useAdminSystemHealth: () => ({ data: null, isLoading: false, refetch: jest.fn() }),
    useAdminBackupStatus: () => ({ data: null, isLoading: false, refetch: jest.fn() }),
    useRefreshAdminAnalytics: () => jest.fn().mockResolvedValue({ success: true }),
}), { virtual: true });

// Canvas Confetti fallback
jest.mock('canvas-confetti', () => {
    const fn = jest.fn(() => Promise.resolve());
    return fn;
}, { virtual: true });


