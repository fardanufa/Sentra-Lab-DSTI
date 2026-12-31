import { useCallback, useEffect, useRef, useState } from 'react';
import { getDashboardSummary } from '../services/dashboardService';
import { AUTO_REFRESH_MS } from '../utils/timeRange';

export function useDashboard({ hours = 24, autoRefresh = true } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const hasDataRef = useRef(false);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (silent && hasDataRef.current) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const result = await getDashboardSummary({ hours });
        hasDataRef.current = true;
        setData(result);
      } catch (err) {
        setError(err.message || 'Gagal memuat ringkasan dashboard.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [hours]
  );

  useEffect(() => {
    load({ silent: hasDataRef.current });
  }, [load]);

  useEffect(() => {
    if (!autoRefresh) return undefined;

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        load({ silent: true });
      }
    }, AUTO_REFRESH_MS);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        load({ silent: true });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [autoRefresh, load]);

  const reload = useCallback(() => load({ silent: false }), [load]);

  return { data, loading, refreshing, error, reload };
}
