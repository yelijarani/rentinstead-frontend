export const triggerAdminDashboardRefresh = () => {
  if (typeof window === 'undefined') {
    return;
  }

  window.dispatchEvent(new CustomEvent('admin-dashboard-refresh'));
};
