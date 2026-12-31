import { useQuery } from '@tanstack/react-query';
import { authApi, getCachedUserMeta } from '../api/auth';
import { useUserStore } from '../store/userStore';
import { useEffect } from 'react';
import Cookies from 'js-cookie';

export function useUser() {
  const { user, setUser, updateXP, updateHearts, updateGems, updateStreak } = useUserStore();
  const token = typeof window !== 'undefined' ? Cookies.get('access_token') : undefined;

  // Hydrate immediately from cached session metadata so UI renders non-blocking
  useEffect(() => {
    if (!user && token) {
      const cached = getCachedUserMeta();
      if (cached) setUser(cached);
    }
  }, [user, token, setUser]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      try {
        return await authApi.getMe();
      } catch {
        return null;
      }
    },
    enabled: Boolean(token),
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (data) {
      setUser(data);
    }
  }, [data, setUser]);

  return {
    user: user || data,
    isLoading: Boolean(token) && !user && !data && isLoading,
    isError,
    refetch,
    updateXP,
    updateHearts,
    updateGems,
    updateStreak,
  };
}
