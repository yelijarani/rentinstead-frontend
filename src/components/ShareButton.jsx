import { Share2 } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../context/ToastContext';

function ShareButton({ listingId, listingTitle }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const { addToast } = useToast();

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/listing/${listingId}`;
    const shareText = `Check out this amazing rental: ${listingTitle || 'Listing'} on Rent Instead!`;

    try {
      // Try native share first (mobile)
      if (navigator.share) {
        await navigator.share({
          title: 'Rent Instead',
          text: shareText,
          url: shareUrl,
        });
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(shareUrl);
        addToast('Link copied to clipboard!', 'success');
      }
    } catch (error) {
      // User cancelled share, or clipboard failed
      if (error.name !== 'AbortError') {
        // Try clipboard as last resort
        try {
          await navigator.clipboard.writeText(shareUrl);
          addToast('Link copied to clipboard!', 'success');
        } catch (clipboardError) {
          addToast('Failed to copy link', 'error');
          console.error('Share error:', error);
        }
      }
    }
  };

  return (
    <div className="relative inline-block group">
      <button
        onClick={handleShare}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="p-3 rounded-full bg-white border border-slate-200 hover:border-slate-300 transition-all shadow-md hover:shadow-lg hover:scale-110 active:scale-95"
        title="Share this listing"
      >
        <Share2 className="h-5 w-5 text-slate-600 group-hover:text-emerald-600 transition-colors" />
      </button>

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 px-3 py-1 bg-slate-900 text-white text-xs rounded-full whitespace-nowrap pointer-events-none animate-fadeIn">
          Share
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
        </div>
      )}
    </div>
  );
}

export default ShareButton;
