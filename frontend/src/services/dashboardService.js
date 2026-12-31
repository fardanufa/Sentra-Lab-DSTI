import { USE_MOCK, apiRequest } from './api';
import { MOCK_DASHBOARD_SUMMARY } from './mockData';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getDashboardSummary({ hours = 24 } = {}) {
  const safeHours = Math.max(1, Number(hours) || 24);

  if (USE_MOCK) {
    await delay(220);
    if (safeHours !== 24) {
      return {
        ...MOCK_DASHBOARD_SUMMARY,
        updated_at: new Date().toISOString(),
        hourly_traffic: {
          window_hours: safeHours,
          data_origin: MOCK_DASHBOARD_SUMMARY.hourly_traffic.data_origin,
          series: [],
        },
        is_mock: true,
        mock_window_unavailable: true,
      };
    }
    return {
      ...MOCK_DASHBOARD_SUMMARY,
      updated_at: new Date().toISOString(),
      hourly_traffic: {
        ...MOCK_DASHBOARD_SUMMARY.hourly_traffic,
        window_hours: safeHours,
      },
      is_mock: true,
      mock_window_unavailable: false,
    };
  }

  return apiRequest(`/dashboard?hours=${encodeURIComponent(safeHours)}`);
}
