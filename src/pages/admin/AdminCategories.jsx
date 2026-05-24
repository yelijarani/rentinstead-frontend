import React, { useEffect, useMemo, useState } from 'react';
import { Plus, PencilLine, Trash2, FolderOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import { API } from '../../services/api';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [draft, setDraft] = useState({ title: '', slug: '', description: '' });
  const [editingSlug, setEditingSlug] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const { data } = await API.get('/admin/categories');
        setCategories(data);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Unable to load categories');
      }
    };

    loadCategories();
  }, []);

  const saveCategory = async () => {
    if (!draft.title.trim()) {
      toast.error('Category title is required');
      return;
    }

    const slug = draft.slug.trim() || draft.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

    if (!slug) {
      toast.error('Category slug is required');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        title: draft.title.trim(),
        slug,
        description: draft.description.trim(),
      };

      if (editingSlug) {
        const { data } = await API.patch(`/admin/categories/${editingSlug}`, payload);
        setCategories((current) => current.map((item) => (item.slug === editingSlug ? data : item)));
        toast.success('Category updated');
      } else {
        const { data } = await API.post('/admin/categories', payload);
        setCategories((current) => [data, ...current]);
        toast.success('Category added');
      }

      setDraft({ title: '', slug: '', description: '' });
      setEditingSlug(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save category');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (category) => {
    setEditingSlug(category.slug);
    setDraft({ title: category.title, slug: category.slug, description: category.description || '' });
  };

  const deleteCategory = async (slug) => {
    if (!window.confirm('Delete this custom category?')) {
      return;
    }

    try {
      await API.delete(`/admin/categories/${slug}`);
      setCategories((current) => current.filter((item) => item.slug !== slug));
      toast.success('Category removed');
      if (editingSlug === slug) {
        setEditingSlug(null);
        setDraft({ title: '', slug: '', description: '' });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to delete category');
    }
  };

  const customCount = useMemo(() => categories.filter((item) => !item.isBuiltIn).length, [categories]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.35em] text-emerald-300/80">Catalog control</p>
        <h1 className="mt-3 text-3xl font-bold text-white">Category Management</h1>
        <p className="mt-2 text-sm text-slate-300">Create, edit, and organize the taxonomy used across listing discovery and moderation.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
          <div className="flex items-center gap-2 text-emerald-200">
            <FolderOpen className="h-4 w-4" />
            <span className="text-sm">Add or edit category</span>
          </div>
          <div className="mt-4 space-y-3">
            <label className="block text-sm text-slate-200">
              Title
              <input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-white" placeholder="Luxury sports bikes" />
            </label>
            <label className="block text-sm text-slate-200">
              Slug
              <input value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-white" placeholder="luxury-sports-bikes" />
            </label>
            <label className="block text-sm text-slate-200">
              Description
              <textarea rows="4" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-white" placeholder="Premium inventory curated for premium renters" />
            </label>
            <button disabled={saving} onClick={saveCategory} className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60">
              <Plus className="h-4 w-4" /> {editingSlug ? 'Update category' : 'Add category'}
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-300">Catalog overview</p>
              <h2 className="mt-2 text-lg font-semibold text-white">Active categories</h2>
            </div>
            <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">{customCount} custom</div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {categories.map((category) => (
              <div key={category.slug} className="rounded-2xl bg-white/5 px-4 py-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">{category.title}</p>
                    <p className="text-xs text-slate-400">{category.description || 'Catalog entry'}</p>
                  </div>
                  <span className="text-lg">{category.emoji || '✨'}</span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <button onClick={() => startEdit(category)} className="rounded-lg bg-sky-500/10 px-3 py-1 text-xs text-sky-200">
                    <PencilLine className="mr-1 inline h-3 w-3" /> Edit
                  </button>
                  {!category.isBuiltIn && (
                    <button onClick={() => deleteCategory(category.slug)} className="rounded-lg bg-rose-500/10 px-3 py-1 text-xs text-rose-200">
                      <Trash2 className="mr-1 inline h-3 w-3" /> Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
