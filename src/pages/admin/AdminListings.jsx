import React, { useEffect, useMemo, useState } from 'react';
import { API } from '../../services/api';
import toast from 'react-hot-toast';
import { Search, CheckCircle2, XCircle, ExternalLink, Image as ImageIcon, Star, Trash2, PencilLine, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { triggerAdminDashboardRefresh } from '../../utils/adminRefresh';

const PAGE_SIZE = 6;

export default function AdminListings() {
  const [listings, setListings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState(null);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      const { data } = await API.get('/admin/listings', {
        params: { search: searchTerm, status: statusFilter },
      });
      setListings(data);
      setPage(1);
    } catch (error) {
      toast.error('Failed to fetch listings');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [searchTerm, statusFilter]);

  const filteredListings = useMemo(() => listings, [listings]);
  const paginatedListings = filteredListings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filteredListings.length / PAGE_SIZE));

  const handleApproveReject = async (id, status) => {
    try {
      const { data } = await API.patch(`/admin/approve/${id}`, { status });
      setListings((current) => current.map((item) => (item._id === id ? { ...item, status: data.status } : item)));
      triggerAdminDashboardRefresh();
      toast.success(`Listing marked ${status}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update moderation');
    }
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Delete this listing? It will disappear from the marketplace.')) return;

    try {
      await API.delete(`/admin/listings/${id}`);
      setListings((current) => current.filter((item) => item._id !== id));
      triggerAdminDashboardRefresh();
      toast.success('Listing removed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete listing');
    }
  };

  const handleToggleFeatured = async (item) => {
    try {
      const { data } = await API.patch(`/admin/listings/${item._id}`, { featured: !item.featured });
      setListings((current) => current.map((listing) => (listing._id === item._id ? data : listing)));
      triggerAdminDashboardRefresh();
      toast.success(data.featured ? 'Listing featured' : 'Listing unfeatured');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update listing');
    }
  };

  const openEditor = (listing) => {
    setDraft({
      _id: listing._id,
      title: listing.title,
      description: listing.description,
      category: listing.category,
      price: listing.price,
      location: listing.location,
      status: listing.status || 'approved',
      featured: listing.featured || false,
      availability: listing.availability,
      imageUrl: listing.imageUrl || '',
    });
    setModalOpen(true);
  };

  const submitEdit = async () => {
    try {
      const { data } = await API.patch(`/admin/listings/${draft._id}`, {
        title: draft.title,
        description: draft.description,
        category: draft.category,
        price: draft.price,
        location: draft.location,
        status: draft.status,
        featured: draft.featured,
        availability: draft.availability,
        imageUrl: draft.imageUrl,
      });
      setListings((current) => current.map((item) => (item._id === data._id ? data : item)));
      triggerAdminDashboardRefresh();
      setModalOpen(false);
      toast.success('Listing updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update listing');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-300/80">Moderation board</p>
          <h1 className="mt-3 text-3xl font-bold text-white">Listings Management</h1>
          <p className="mt-2 text-sm text-slate-300">Approve, reject, feature, and edit listings with real control over marketplace quality.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <p className="text-xs text-slate-400">Total listings</p>
            <p className="mt-2 text-2xl font-semibold text-white">{listings.length}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <p className="text-xs text-slate-400">Pending</p>
            <p className="mt-2 text-2xl font-semibold text-amber-300">{listings.filter((item) => item.status === 'pending').length}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <p className="text-xs text-slate-400">Featured</p>
            <p className="mt-2 text-2xl font-semibold text-emerald-300">{listings.filter((item) => item.featured).length}</p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
        <div className="grid gap-3 md:grid-cols-[1.2fr_0.5fr]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search listing title or owner"
              className="w-full rounded-xl border border-white/10 bg-slate-900/70 py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-500"
            />
          </div>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-white">
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/60">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-slate-200">
            <thead className="bg-white/5 text-xs uppercase tracking-[0.2em] text-slate-400">
              <tr>
                <th className="px-4 py-4 text-left">Listing</th>
                <th className="px-4 py-4 text-left">Owner</th>
                <th className="px-4 py-4 text-left">Price</th>
                <th className="px-4 py-4 text-left">Status</th>
                <th className="px-4 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-4 py-12 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-emerald-500/20 border-t-emerald-500" />
                  </td>
                </tr>
              ) : paginatedListings.length > 0 ? (
                <AnimatePresence>
                  {paginatedListings.map((listing) => (
                    <motion.tr key={listing._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80">
                            {listing.images?.[0] ? (
                              <img src={listing.images[0]} alt={listing.title} className="h-full w-full object-cover" />
                            ) : (
                              <ImageIcon className="h-5 w-5 text-slate-400" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-white">{listing.title}</p>
                            <p className="text-xs text-slate-400 capitalize">{listing.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-white">{listing.owner?.name || 'Unknown owner'}</p>
                        <p className="text-xs text-slate-400">{listing.owner?.email || 'No email'}</p>
                      </td>
                      <td className="px-4 py-4 text-emerald-200">₹{listing.price}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${listing.status === 'approved' ? 'bg-emerald-500/10 text-emerald-200' : listing.status === 'rejected' ? 'bg-rose-500/10 text-rose-200' : 'bg-amber-500/10 text-amber-200'}`}>
                          {listing.status || 'approved'}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handleApproveReject(listing._id, 'approved')} className="rounded-lg p-2 text-emerald-200 transition hover:bg-emerald-500/10">
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleApproveReject(listing._id, 'rejected')} className="rounded-lg p-2 text-rose-200 transition hover:bg-rose-500/10">
                            <XCircle className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleToggleFeatured(listing)} className="rounded-lg p-2 text-amber-200 transition hover:bg-amber-500/10">
                            <Star className={`h-4 w-4 ${listing.featured ? 'fill-current' : ''}`} />
                          </button>
                          <button onClick={() => openEditor(listing)} className="rounded-lg p-2 text-sky-200 transition hover:bg-sky-500/10">
                            <PencilLine className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDeleteListing(listing._id)} className="rounded-lg p-2 text-rose-200 transition hover:bg-rose-500/10">
                            <Trash2 className="h-4 w-4" />
                          </button>
                          <a href={`/listing/${listing._id}`} target="_blank" rel="noreferrer" className="rounded-lg p-2 text-sky-200 transition hover:bg-sky-500/10">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              ) : (
                <tr>
                  <td colSpan="5" className="px-4 py-12 text-center text-slate-400">No listings found for the current search.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-sm text-slate-300">
          <span>Showing {paginatedListings.length} of {filteredListings.length} listings</span>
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

      <AnimatePresence>
        {modalOpen && draft && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 px-4">
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="w-full max-w-2xl rounded-3xl border border-white/10 bg-slate-950 p-6 shadow-[0_25px_80px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-emerald-300">Edit listing</p>
                  <h2 className="mt-2 text-xl font-semibold text-white">{draft.title}</h2>
                </div>
                <button onClick={() => setModalOpen(false)} className="rounded-full border border-white/10 px-3 py-1 text-sm text-slate-200">Close</button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="text-sm text-slate-200">
                  Title
                  <input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-white" />
                </label>
                <label className="text-sm text-slate-200">
                  Price
                  <input type="number" value={draft.price} onChange={(event) => setDraft({ ...draft, price: Number(event.target.value) })} className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-white" />
                </label>
                <label className="text-sm text-slate-200">
                  Category
                  <input value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-white" />
                </label>
                <label className="text-sm text-slate-200">
                  Location
                  <input value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })} className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-white" />
                </label>
                <label className="text-sm text-slate-200 sm:col-span-2">
                  Description
                  <textarea rows="4" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-white" />
                </label>
                <label className="text-sm text-slate-200">
                  Status
                  <select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })} className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-white">
                    <option value="pending">pending</option>
                    <option value="approved">approved</option>
                    <option value="rejected">rejected</option>
                  </select>
                </label>
                <label className="text-sm text-slate-200">
                  Featured
                  <select value={draft.featured ? 'true' : 'false'} onChange={(event) => setDraft({ ...draft, featured: event.target.value === 'true' })} className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-white">
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </label>
              </div>
              <div className="mt-5 flex items-center justify-end gap-3">
                <button onClick={() => setModalOpen(false)} className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-200">Cancel</button>
                <button onClick={submitEdit} className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950">Save changes</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
