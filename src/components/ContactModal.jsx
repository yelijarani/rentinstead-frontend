import { useEffect, useState } from 'react';

export default function ContactModal({ open, onClose, owner, propertyTitle }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open) {
      setError(null);
    }
  }, [open]);

  if (!open) return null;

  const phone = owner?.phone || '';
  const email = owner?.email || '';
  const name = owner?.name || 'Property owner';

  const whatsappHref = phone ? `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(
    name
  )}%2C%20I'm%20interested%20in%20your%20listing%20(${encodeURIComponent(propertyTitle || '')})` : null;
  const mailtoHref = email ? `mailto:${email}?subject=${encodeURIComponent('Booking inquiry')}&body=${encodeURIComponent(
    `Hi ${name},%0D%0A%0D%0AI am contacting you about ${propertyTitle || ''}.`)} ` : null;
  const telHref = phone ? `tel:${phone.replace(/[^+0-9]/g, '')}` : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-[min(720px,96%)] rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold">Contact {name}</h3>
            <p className="mt-1 text-sm text-slate-600">Owner of: <span className="font-medium">{propertyTitle}</span></p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700">Close</button>
        </div>

        <div className="mt-4 grid gap-3">
          {loading && <div className="text-sm text-slate-500">Loading...</div>}
          {error && <div className="text-sm text-rose-600">{error}</div>}

          <div className="rounded-lg border border-slate-100 p-4">
            <div className="text-sm text-slate-500">Name</div>
            <div className="mt-1 font-semibold text-slate-900">{name}</div>
            <div className="mt-3 text-sm text-slate-500">Email</div>
            <div className="mt-1 font-medium text-slate-900">{email || 'Not provided'}</div>
            <div className="mt-3 text-sm text-slate-500">Phone</div>
            <div className="mt-1 font-medium text-slate-900">{phone || 'Not provided'}</div>
          </div>

          <div className="mt-2 flex flex-wrap gap-3">
            <a
              href={whatsappHref || '#'}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white ${!whatsappHref ? 'opacity-50 pointer-events-none' : ''}`}
            >
              WhatsApp
            </a>
            <a
              href={mailtoHref || '#'}
              className={`inline-flex items-center gap-2 rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white ${!mailtoHref ? 'opacity-50 pointer-events-none' : ''}`}
            >
              Email
            </a>
            <a
              href={telHref || '#'}
              className={`inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white ${!telHref ? 'opacity-50 pointer-events-none' : ''}`}
            >
              Call
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
