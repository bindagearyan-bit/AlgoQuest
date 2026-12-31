import api, { clearApiCache } from './axios';
import Cookies from 'js-cookie';

const USER_META_KEY = 'algoquest_user_meta';
let inFlightMe: Promise<any> | null = null;

export function getCachedUserMeta() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(USER_META_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setCachedUserMeta(user: any) {
  if (typeof window === 'undefined' || !user) return;
  try {
    localStorage.setItem(USER_META_KEY, JSON.stringify(user));
  } catch {}
}

export const authApi = {
  signup: async (data: { email: string; username: string; password: string; selectedLevel?: string }) => {
    const res = await api.post('/auth/signup', data);
    if (res.data?.data?.accessToken) {
      Cookies.set('access_token', res.data.data.accessToken, { expires: 1 });
      Cookies.set('refresh_token', res.data.data.refreshToken, { expires: 7 });
    }
    if (res.data?.data?.user) {
      setCachedUserMeta(res.data.data.user);
    }
    return res.data;
  },

  login: async (data: { email: string; password: string; selectedLevel?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' }) => {
    const res = await api.post('/auth/login', data);
    if (res.data?.data?.accessToken) {
      Cookies.set('access_token', res.data.data.accessToken, { expires: 1 });
      Cookies.set('refresh_token', res.data.data.refreshToken, { expires: 7 });
    }
    if (res.data?.data?.user) {
      setCachedUserMeta(res.data.data.user);
    }
    return res.data;
  },

  logout: async () => {
    Cookies.remove('access_token');
    Cookies.remove('refresh_token');
    clearApiCache();
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(USER_META_KEY);
      } catch {}
    }
    try {
      await api.post('/auth/logout');
    } catch {}
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  },

  getMe: async () => {
    if (inFlightMe) return inFlightMe;
    inFlightMe = api
      .get('/auth/me')
      .then((res) => {
        const me = res.data?.data;
        if (me) setCachedUserMeta(me);
        return me;
      })
      .finally(() => {
        inFlightMe = null;
      });
    return inFlightMe;
  },
};
