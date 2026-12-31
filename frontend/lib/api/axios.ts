import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import Cookies from 'js-cookie';

const GET_CACHE_TTL_MS = 18_000; // 18s short-lived GET cache
const getCache = new Map<string, { expiresAt: number; response: AxiosResponse }>();
let refreshPromise: Promise<string | null> | null = null;

export function clearApiCache() {
  getCache.clear();
}

const api = axios.create({
  baseURL:
    typeof window !== 'undefined'
      ? '/api/v1'
      : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
  timeout: 25000,
  withCredentials: true,
});

// Attach JWT and invalidate GET cache on mutations
api.interceptors.request.use((config) => {
  const token = Cookies.get('access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const method = (config.method || 'get').toLowerCase();
  if (method !== 'get' && method !== 'head') {
    clearApiCache();
  }

  return config;
});

// Serve short-lived GET cache for read endpoints
const rawGet = api.get.bind(api);
api.get = function cachedGet<T = any, R = AxiosResponse<T>, D = any>(
  url: string,
  config?: AxiosRequestConfig<D>
): Promise<R> {
  const token = Cookies.get('access_token') || '';
  const key = `${token}:${url}:${JSON.stringify(config?.params || {})}`;
  const cached = getCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return Promise.resolve(cached.response as R);
  }
  return rawGet<T, R, D>(url, config).then((res) => {
    getCache.set(key, { expiresAt: Date.now() + GET_CACHE_TTL_MS, response: res as AxiosResponse });
    return res as R;
  }) as Promise<R>;
};

async function refreshSession(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = Cookies.get('refresh_token');
    if (!refreshToken) return null;

    const refreshUrl =
      typeof window !== 'undefined'
        ? '/api/v1/auth/refresh-token'
        : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'}/auth/refresh-token`;

    const res = await axios.post(refreshUrl, { refreshToken });
    if (res.data?.success && res.data.data?.accessToken) {
      const newAccess = res.data.data.accessToken;
      Cookies.set('access_token', newAccess, { expires: 1 });
      if (res.data.data?.refreshToken) {
        Cookies.set('refresh_token', res.data.data.refreshToken, { expires: 7 });
      }
      return newAccess;
    }
    return null;
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

// Single-flight auto-refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const newAccess = await refreshSession();
        if (newAccess) {
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          return api(originalRequest);
        }
      } catch {
        // Refresh failed; clear session below
      }

      Cookies.remove('access_token');
      Cookies.remove('refresh_token');
      clearApiCache();
      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem('algoquest_user_meta');
        } catch {}
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
