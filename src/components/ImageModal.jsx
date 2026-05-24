import { X, ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

const ImageFallback = ({ className }) => (
  <div className={`flex items-center justify-center bg-slate-800/80 backdrop-blur-sm text-slate-500 ${className}`}>
    <ImageIcon className="w-1/3 h-1/3 min-w-[32px] min-h-[32px]" />
  </div>
);

function ImageModal({ images = [], initialIndex = 0, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isAnimating, setIsAnimating] = useState(false);
  const [imageErrors, setImageErrors] = useState({});

  const validImages = Array.isArray(images) ? images.filter(Boolean) : [];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') handlePrevious();
      if (e.key === 'ArrowRight') handleNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, onClose]);

  const handleNext = () => {
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev + 1) % validImages.length);
    setTimeout(() => setIsAnimating(false), 300);
  };

  const handlePrevious = () => {
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
    setTimeout(() => setIsAnimating(false), 300);
  };

  const handleImageError = (index) => {
    setImageErrors(prev => ({ ...prev, [index]: true }));
  };

  if (!validImages.length) return null;

  const currentImage = validImages[currentIndex];
  const hasError = imageErrors[currentIndex];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/98 backdrop-blur-md animate-fadeIn">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 z-50 rounded-full bg-white/10 p-3 text-white backdrop-blur-md hover:bg-white/20 transition-all duration-300 group border border-white/20 hover:border-white/40 shadow-lg"
      >
        <X className="h-6 w-6" />
      </button>

      {/* Main Image Container */}
      <div className="relative h-full w-full flex items-center justify-center px-4 py-12">
        <div className={`transition-all duration-300 flex items-center justify-center w-full h-full ${isAnimating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
          {!hasError ? (
            <img
              src={currentImage}
              alt="Gallery enlarged view"
              onError={() => handleImageError(currentIndex)}
              loading="lazy"
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl"
            />
          ) : (
            <ImageFallback className="w-[80vw] h-[60vh] max-w-4xl rounded-2xl shadow-2xl" />
          )}
        </div>

        {/* Navigation Buttons */}
        {validImages.length > 1 && (
          <>
            <button
              onClick={handlePrevious}
              className="absolute left-6 top-1/2 -translate-y-1/2 rounded-full bg-black/50 backdrop-blur-md p-4 text-white hover:bg-black/70 transition-all duration-300 border border-white/10 hover:border-white/30 shadow-xl group z-10"
            >
              <ChevronLeft className="h-8 w-8 group-hover:-translate-x-1 transition-transform" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-6 top-1/2 -translate-y-1/2 rounded-full bg-black/50 backdrop-blur-md p-4 text-white hover:bg-black/70 transition-all duration-300 border border-white/10 hover:border-white/30 shadow-xl group z-10"
            >
              <ChevronRight className="h-8 w-8 group-hover:translate-x-1 transition-transform" />
            </button>
          </>
        )}
      </div>

      {/* Image Counter */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 rounded-full bg-black/50 backdrop-blur-md px-6 py-2 text-white border border-white/10 font-semibold shadow-lg text-sm">
        {currentIndex + 1} / {validImages.length}
      </div>

      {/* Thumbnail Strip */}
      {validImages.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 overflow-x-auto px-4 max-w-4xl pb-4 snap-x snap-mandatory scrollbar-hide">
          {validImages.map((img, idx) => {
            const isSelected = idx === currentIndex;
            const isError = imageErrors[idx];
            
            return (
              <button
                key={`modal-thumb-${idx}`}
                onClick={() => {
                  if (idx !== currentIndex) {
                    setIsAnimating(true);
                    setCurrentIndex(idx);
                    setTimeout(() => setIsAnimating(false), 300);
                  }
                }}
                className={`flex-shrink-0 h-20 w-20 rounded-xl overflow-hidden transition-all duration-300 snap-start transform ${
                  isSelected
                    ? 'ring-4 ring-emerald-500 scale-110 shadow-xl z-10'
                    : 'opacity-50 hover:opacity-100 hover:scale-105 ring-1 ring-white/20'
                }`}
              >
                {!isError ? (
                  <img 
                    src={img} 
                    alt="Gallery view" 
                    onError={() => handleImageError(idx)}
                    loading="lazy"
                    className="h-full w-full object-cover" 
                  />
                ) : (
                  <ImageFallback className="w-full h-full" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ImageModal;
