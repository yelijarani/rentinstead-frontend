import React, { useEffect, useMemo, useState } from 'react';
import { API } from '../../services/api';
import toast from 'react-hot-toast';
import { Search, ShieldAlert, Trash2, CheckCircle2, XCircle, Shield, UserRoundCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { triggerAdminDashboardRefresh } from '../../utils/adminRefresh';

const PAGE_SIZE = 8;

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await API.get('/admin/users', {
        params: {
          search: searchTerm,
          role: roleFilter,
          status: statusFilter,
        },
      });
      setUsers(data);
      setPage(1);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchTerm, roleFilter, statusFilter]);

  const handleBanToggle = async (userId) => {
    try {
      const { data } = await API.patch(`/admin/ban/${userId}`);
      setUsers((current) => current.map((user) => (user._id === userId ? { ...user, status: data.status } : user)));
      triggerAdminDashboardRefresh();
      toast.success(`User status updated to ${data.status}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update user status');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This cannot be undone.')) return;

    try {
      await API.delete(`/admin/user/${userId}`);
      setUsers((current) => current.filter((user) => user._id !== userId));
      triggerAdminDashboardRefresh();
      toast.success('User deleted successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      const { data } = await API.patch(`/admin/user/${userId}/role`, { role });
      setUsers((current) => current.map((user) => (user._id === userId ? { ...user, role: data.role } : user)));
      triggerAdminDashboardRefresh();
      toast.success(`Role updated to ${data.role}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update role');
    }
  };

  const handleVerifyKYC = async (userId, trusted) => {
    try {
      const { data } = await API.patch(`/admin/user/${userId}/trust`, { trusted });
      setUsers((current) => current.map((user) => (user._id === userId ? { ...user, trusted: data.trusted } : user)));
      triggerAdminDashboardRefresh();
      toast.success(data.trusted ? 'KYC verified' : 'KYC verification removed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update verification');
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const name = (user.name || '').toLowerCase();
      const email = (user.email || '').toLowerCase();
      return name.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
    });
  }, [users, searchTerm]);

  const paginatedUsers = filteredUsers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));

  const totalActive = users.filter((user) => user.status === 'active').length;
  const totalBanned = users.filter((user) => user.status === 'banned').length;
  const totalVerified = users.filter((user) => user.trusted).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-300/80">User intelligence</p>
          <h1 className="mt-3 text-3xl font-bold text-white">User Management</h1>
          <p className="mt-2 text-sm text-slate-300">Search, filter, verify KYC, and control access across every registered profile.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <p className="text-xs text-slate-400">Total users</p>
            <p className="mt-2 text-2xl font-semibold text-white">{users.length}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <p className="text-xs text-slate-400">Active</p>
            <p className="mt-2 text-2xl font-semibold text-emerald-300">{totalActive}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <p className="text-xs text-slate-400">Verified</p>
            <p className="mt-2 text-2xl font-semibold text-sky-300">{totalVerified}</p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
        <div className="grid gap-3 lg:grid-cols-[1.1fr_0.5fr_0.5fr]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by name or email"
              className="w-full rounded-xl border border-white/10 bg-slate-900/70 py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/40"
            />
          </div>
          <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-white">
            <option value="all">All roles</option>
            <option value="user">Users</option>
            <option value="owner">Owners</option>
            <option value="admin">Admins</option>
          </select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-white">
            <option value="all">All status</option>
            <option value="active">Active</option>
            <option value="banned">Banned</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/60">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-slate-200">
            <thead className="bg-white/5 text-xs uppercase tracking-[0.2em] text-slate-400">
              <tr>
                <th className="px-4 py-4 text-left">User</th>
                <th className="px-4 py-4 text-left">Role</th>
                <th className="px-4 py-4 text-left">Status</th>
                <th className="px-4 py-4 text-left">KYC</th>
                <th className="px-4 py-4 text-left">Joined</th>
                <th className="px-4 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="px-4 py-12 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-emerald-500/20 border-t-emerald-500" />
                  </td>
                </tr>
              ) : paginatedUsers.length > 0 ? (
                <AnimatePresence>
                  {paginatedUsers.map((user) => (
                    <motion.tr key={user._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-sm font-bold text-emerald-200">
                            {user.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-white">{user.name}</p>
                            <p className="text-xs text-slate-400">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <select
                          value={user.role}
                          onChange={(event) => handleRoleChange(user._id, event.target.value)}
                          disabled={user.role === 'admin'}
                          className="rounded-lg border border-white/10 bg-slate-900/80 px-2 py-1 text-xs text-white disabled:cursor-not-allowed"
                        >
                          <option value="user">user</option>
                          <option value="owner">owner</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${user.status === 'active' ? 'bg-emerald-500/10 text-emerald-200' : 'bg-rose-500/10 text-rose-200'}`}>
                          {user.status === 'active' ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                          {user.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          onClick={() => handleVerifyKYC(user._id, !user.trusted)}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${user.trusted ? 'bg-sky-500/10 text-sky-200' : 'bg-amber-500/10 text-amber-200'}`}
                        >
                          {user.trusted ? <Shield className="h-3 w-3" /> : <UserRoundCheck className="h-3 w-3" />}
                          {user.trusted ? 'Verified' : 'Verify KYC'}
                        </button>
                      </td>
                      <td className="px-4 py-4 text-slate-300">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handleBanToggle(user._id)} disabled={user.role === 'admin'} className="rounded-lg p-2 text-amber-200 transition hover:bg-amber-500/10 disabled:cursor-not-allowed disabled:opacity-40">
                            <ShieldAlert className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDeleteUser(user._id)} disabled={user.role === 'admin'} className="rounded-lg p-2 text-rose-200 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-40">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-12 text-center text-slate-400">No users match the current filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-sm text-slate-300">
          <span>Showing {paginatedUsers.length} of {filteredUsers.length} users</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-lg border border-white/10 p-2 disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span>{page} / {totalPages}</span>
            <button onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page === totalPages} className="rounded-lg border border-white/10 p-2 disabled:opacity-40">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
