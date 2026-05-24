import { useState } from 'react';

function MapPreview({ location, title = 'Map preview', height = 'h-64' }) {
  const trimmedLocation = (location || '').trim();
  const [copied, setCopied] = useState(false);

  if (!trimmedLocation) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-5 text-sm text-slate-500">
        Add a location to preview the map.
      </div>
    );
  }

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmedLocation)}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(trimmedLocation)}`;

  const handleCopyLocation = async () => {
    try {
      await navigator.clipboard.writeText(trimmedLocation);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleShareLocation = async () => {
    const shareUrl = googleMapsUrl;

    if (navigator.share) {
      try {
        await navigator.share({
          title: title || 'Location',
          text: trimmedLocation,
          url: shareUrl,
        });
        return;
      } catch {
        // fall back to clipboard if share is dismissed
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">{title}</p>
            <p className="text-xs text-slate-500">{trimmedLocation}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700"
            >
              Open in Google Maps
            </a>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
            >
              Get Directions
            </a>
            <button
              type="button"
              onClick={handleCopyLocation}
              className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              {copied ? 'Copied!' : 'Copy location'}
            </button>
            <button
              type="button"
              onClick={handleShareLocation}
              className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              Share link
            </button>
          </div>
        </div>
      </div>
      <iframe
        title={`${title} for ${trimmedLocation}`}
        src={`https://www.google.com/maps?q=${encodeURIComponent(trimmedLocation)}&z=13&output=embed`}
        className={`w-full ${height}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}

export default MapPreview;
