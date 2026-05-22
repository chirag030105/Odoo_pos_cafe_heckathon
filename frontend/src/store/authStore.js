import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      currency: 'USD',
      country: 'US',
      language: 'en',
      theme: 'light',
      
      setAuth: (user, token) => set({ user, token, country: user.country || 'US' }),
      logout: () => set({ user: null, token: null }),
      setCurrency: (currency) => set({ currency }),
      setCountry: (country) => set({ country }),
      setLanguage: (language) => set({ language }),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
    }),
    {
      name: 'auth-storage',
    }
  )
);
