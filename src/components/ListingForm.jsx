import { useEffect, useMemo, useRef, useState } from 'react';
import categories from '../data/categories';

function CategorySelect({ name, value, onChange, className = '' }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter((c) => c.label.toLowerCase().includes(q));
  }, [query]);

  useEffect(() => {
    function onDoc(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  const selected = categories.find((c) => c.slug === value);

  return (
    <div ref={ref} className={`${className} relative`}>
      <input
        name={name}
        value={selected ? selected.label : query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        placeholder="Search or choose a category"
        className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 focus:border-cyan-500 focus:outline-none"
      />

      {open && (
        <div className="absolute z-50 mt-2 max-h-60 w-full overflow-auto rounded-2xl border bg-white shadow-lg">
          {filtered.length === 0 ? (
            <div className="p-3 text-sm text-slate-500">No categories</div>
          ) : (
            filtered.map((c) => (
              <button
                type="button"
                key={c.slug}
                onClick={() => { onChange(c.slug); setQuery(c.label); setOpen(false); }}
                className="w-full text-left px-4 py-3 hover:bg-slate-100"
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm text-slate-700">{c.label}</div>
                  <div className="text-xs text-slate-400">{c.group}</div>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
const conditions = ['New', 'Excellent', 'Good', 'Fair', 'Needs Repair'];
const availabilityOptions = [
  { value: 'true', label: 'Available' },
  { value: 'false', label: 'Unavailable' },
];

const initialFormState = {
  title: '',
  description: '',
  // store category slug
  category: categories[0]?.slug || '',
  condition: conditions[1],
  price: '',
  replacementValue: '',
  location: '',
  availability: 'true',
};

function ListingForm({ onSubmit, loading }) {
  const [form, setForm] = useState(initialFormState);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  const previews = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files]
  );

  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleFiles = (selectedFiles) => {
    const imageFiles = Array.from(selectedFiles).filter((file) => file.type.startsWith('image/'));
    if (!imageFiles.length) return;
    setFiles((prev) => {
      const combined = [...prev, ...imageFiles].slice(0, 8);
      return combined;
    });
    setErrors((prev) => ({ ...prev, images: undefined }));
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    handleFiles(event.dataTransfer.files);
  };

  const handlePaste = (event) => {
    const pasteFiles = Array.from(event.clipboardData.files || []);
    handleFiles(pasteFiles);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Title is required';
    if (!form.description.trim()) nextErrors.description = 'Description is required';
    if (!form.category) nextErrors.category = 'Category is required';
    if (!form.condition) nextErrors.condition = 'Condition is required';
    if (!form.price || Number(form.price) <= 0) nextErrors.price = 'Valid rental price is required';
    if (!form.replacementValue || Number(form.replacementValue) <= 0) nextErrors.replacementValue = 'Valid replacement value is required';
    if (!form.location.trim()) nextErrors.location = 'Location is required';
    if (files.length === 0) nextErrors.images = 'Upload at least one photo';
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validate();
    if (Object.keys(validation).length) {
      setErrors(validation);
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, value);
    });
    files.forEach((file) => formData.append('images', file));

    await onSubmit(formData);
  };

  const removeImage = (index) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid gap-6 xl:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Title</span>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 focus:border-cyan-500 focus:outline-none"
            placeholder="Cozy downtown apartment"
          />
          {errors.title && <p className="mt-2 text-sm text-rose-600">{errors.title}</p>}
        </label>

        <label className="block relative">
          <span className="text-sm font-semibold text-slate-700">Category</span>
          <CategorySelect
            name="category"
            value={form.category}
            onChange={(slug) => setForm((prev) => ({ ...prev, category: slug }))}
            className="mt-2"
          />
          {errors.category && <p className="mt-2 text-sm text-rose-600">{errors.category}</p>}
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-semibold text-slate-700">Description</span>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows="5"
          className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 focus:border-cyan-500 focus:outline-none"
          placeholder="Describe the property, amenities, and nearby attractions."
        />
        {errors.description && <p className="mt-2 text-sm text-rose-600">{errors.description}</p>}
      </label>

      <div className="grid gap-6 xl:grid-cols-3">
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Condition</span>
          <select
            name="condition"
            value={form.condition}
            onChange={handleChange}
            className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 focus:border-cyan-500 focus:outline-none"
          >
            {conditions.map((condition) => (
              <option key={condition} value={condition}>{condition}</option>
            ))}
          </select>
          {errors.condition && <p className="mt-2 text-sm text-rose-600">{errors.condition}</p>}
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Availability</span>
          <select
            name="availability"
            value={form.availability}
            onChange={handleChange}
            className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 focus:border-cyan-500 focus:outline-none"
          >
            {availabilityOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Location</span>
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 focus:border-cyan-500 focus:outline-none"
            placeholder="City, neighborhood, or address"
          />
          {errors.location && <p className="mt-2 text-sm text-rose-600">{errors.location}</p>}
        </label>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Rental Price</span>
          <div className="mt-2 flex items-center rounded-3xl border border-slate-300 bg-slate-50 px-4">
            <span className="text-slate-500">$</span>
            <input
              name="price"
              value={form.price}
              onChange={handleChange}
              type="number"
              min="0"
              className="ml-2 w-full rounded-3xl border-0 bg-transparent px-0 py-3 focus:outline-none"
              placeholder="0"
            />
          </div>
          {errors.price && <p className="mt-2 text-sm text-rose-600">{errors.price}</p>}
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Replacement Value</span>
          <div className="mt-2 flex items-center rounded-3xl border border-slate-300 bg-slate-50 px-4">
            <span className="text-slate-500">$</span>
            <input
              name="replacementValue"
              value={form.replacementValue}
              onChange={handleChange}
              type="number"
              min="0"
              className="ml-2 w-full rounded-3xl border-0 bg-transparent px-0 py-3 focus:outline-none"
              placeholder="0"
            />
          </div>
          {errors.replacementValue && <p className="mt-2 text-sm text-rose-600">{errors.replacementValue}</p>}
        </label>
      </div>

      <div
        className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-cyan-400 hover:bg-slate-100"
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        onPaste={handlePaste}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={(event) => handleFiles(event.target.files)}
          className="hidden"
        />
        <div className="mx-auto max-w-xl">
          <p className="text-sm font-semibold text-slate-900">Upload photos</p>
          <p className="mt-3 text-sm text-slate-500">
            Drag and drop up to 8 images here, paste from clipboard, or click to browse.
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 rounded-full bg-cyan-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-cyan-700"
          >
            Choose images
          </button>
          {errors.images && <p className="mt-3 text-sm text-rose-600">{errors.images}</p>}
        </div>
      </div>

      {previews.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {previews.map((preview, index) => (
            <div key={preview} className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <img src={preview} alt={`Preview ${index + 1}`} className="h-40 w-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-sm hover:bg-white"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Ready to list your item?</h3>
          <p className="mt-1 text-sm text-slate-500">Submit your property and start receiving rental requests.</p>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center rounded-full bg-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Publishing...' : 'Publish Listing'}
        </button>
      </div>
    </form>
  );
}

export default ListingForm;
