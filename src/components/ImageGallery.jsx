import { useState } from 'react';
import { Image as ImageIcon, Maximize2 } from 'lucide-react';

const ImageFallback = ({ className }) => (
  <div className={`flex items-center justify-center bg-slate-100/80 backdrop-blur-sm text-slate-300 ${className}`}>
    <ImageIcon className="w-1/3 h-1/3 min-w-[24px] min-h-[24px]" />
  </div>
);

function ImageGallery({ images = [], onImageClick, onViewAll }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageErrors, setImageErrors] = useState({});

  const validImages = Array.isArray(images) ? images.filter(Boolean) : [];

  const handleImageError = (index) => {
    setImageErrors((prev) => ({ ...prev, [index]: true }));
  };

  if (!validImages.length) {
    return (
      <div className="rounded-3xl bg-slate-50 p-12 flex flex-col items-center justify-center h-[400px] md:h-[500px] border border-slate-200 shadow-sm">
        <ImageFallback className="w-full h-full rounded-2xl" />
      </div>
    );
  }

  const selectedImage = validImages[selectedIndex] || validImages[0];
  const hasErrorMain = imageErrors[selectedIndex];

  return (
    <div className="space-y-4">
      {/* Main Preview Image */}
      <div 
        className="relative w-full h-[400px] md:h-[500px] rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/50 shadow-sm group cursor-pointer"
        onClick={() => {
          if (onImageClick) onImageClick(selectedIndex);
        }}
      >
        {!hasErrorMain ? (
          <img
            src={selectedImage}
            alt="Listing main view"
            onError={() => handleImageError(selectedIndex)}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <ImageFallback className="w-full h-full" />
        )}
        
        {/* Subtle overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
        
        {/* Expand Icon */}
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-md transform hover:scale-110">
          <Maximize2 className="h-5 w-5 text-slate-700" />
        </div>

        {/* Image Counter Badge */}
        <div className="absolute bottom-4 right-4 bg-black/60 text-white text-xs font-semibold px-4 py-2 rounded-full backdrop-blur-md border border-white/20 shadow-sm">
          {selectedIndex + 1} / {validImages.length}
        </div>
      </div>

      {/* Thumbnail Strip */}
      {validImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2 pt-1 snap-x snap-mandatory scrollbar-hide">
          {validImages.map((img, idx) => {
            const isSelected = idx === selectedIndex;
            const isError = imageErrors[idx];

            return (
              <button
                key={`gallery-thumb-${idx}`}
                onClick={() => setSelectedIndex(idx)}
                className={`
                  relative flex-shrink-0 h-24 w-24 md:h-28 md:w-28 rounded-2xl overflow-hidden snap-start
                  transition-all duration-300 transform
                  ${isSelected 
                    ? 'ring-4 ring-emerald-500 ring-offset-2 scale-105 shadow-lg z-10' 
                    : 'ring-1 ring-slate-200 hover:ring-emerald-300 opacity-70 hover:opacity-100 hover:scale-105'}
                `}
              >
                {!isError ? (
                  <img
                    src={img}
                    alt="Listing view"
                    onError={() => handleImageError(idx)}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageFallback className="w-full h-full" />
                )}
                <div className={`absolute inset-0 bg-black/20 transition-opacity duration-300 ${isSelected ? 'opacity-0' : 'opacity-100 group-hover:opacity-0'}`} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ImageGallery;
