export const normalizeRole = (role) => {
  if (!role) return 'renter';
  if (role === 'user') return 'renter';
  return role;
};

export const getRoleLabel = (role) => {
  const normalized = normalizeRole(role);
  if (normalized === 'admin') return 'Admin';
  if (normalized === 'owner') return 'Owner';
  return 'Renter';
};

export const getDashboardPath = (role) => {
  const normalized = normalizeRole(role);
  if (normalized === 'admin') return '/admin';
  if (normalized === 'owner') return '/owner-dashboard';
  return '/renter-dashboard';
};
