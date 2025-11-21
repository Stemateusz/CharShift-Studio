import React, { useState } from 'react';
import { GeneratedImage } from '../types';
import { Download, Maximize2, X, AlertCircle } from 'lucide-react';

interface GalleryProps {
  images: GeneratedImage[];
}

export const Gallery: React.FC<GalleryProps> = ({ images }) => {
  const [modalImage, setModalImage] = useState<GeneratedImage | null>(null);

  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px] border-2 border-dashed border-zinc-800 rounded-xl text-zinc-500">
        <div className="p-4 bg-zinc-900 rounded-full mb-4">
          <Maximize2 className="w-8 h-8 opacity-50" />
        </div>
        <p className="text-lg font-medium">No variations generated yet</p>
        <p className="text-sm opacity-60 max-w-md text-center mt-2">
          Upload a character and select angles to generate consistent variations.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {images.map((img) => (
          <div 
            key={img.id} 
            className="group relative bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
          >
            {/* Status Layers */}
            {img.status === 'loading' && (
              <div className="absolute inset-0 z-10 bg-zinc-900/80 backdrop-blur-sm flex flex-col items-center justify-center text-zinc-300">
                <svg className="animate-spin h-8 w-8 text-indigo-500 mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-sm font-medium animate-pulse">Generating {img.angle}...</span>
              </div>
            )}

            {img.status === 'error' && (
              <div className="absolute inset-0 z-10 bg-zinc-900 flex flex-col items-center justify-center text-red-400 p-4 text-center">
                <AlertCircle className="w-10 h-10 mb-2 opacity-50" />
                <p className="font-medium">Generation Failed</p>
                <p className="text-xs opacity-70 mt-1">Please try again.</p>
              </div>
            )}

            {/* Image Display */}
            <div className="aspect-[1/1] w-full relative overflow-hidden bg-zinc-950">
               {img.url && (
                 <img 
                    src={img.url} 
                    alt={img.angle}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                  />
               )}
            </div>

            {/* Overlay Actions */}
            {img.status === 'success' && (
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button 
                  onClick={() => setModalImage(img)}
                  className="p-2 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-colors"
                  title="View Fullscreen"
                >
                  <Maximize2 className="w-5 h-5" />
                </button>
                <a 
                  href={img.url} 
                  download={`char-shift-${img.angle.toLowerCase().replace(/\s/g, '-')}.png`}
                  className="p-2 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-colors"
                  title="Download"
                >
                  <Download className="w-5 h-5" />
                </a>
              </div>
            )}

            {/* Caption */}
            <div className="p-3 bg-zinc-900 border-t border-zinc-800">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-zinc-200">{img.angle}</span>
                <span className="text-[10px] uppercase tracking-wider text-zinc-500">
                  {img.status === 'success' ? 'Ready' : img.status}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modalImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative max-w-5xl w-full max-h-[90vh] flex flex-col">
            <button 
              onClick={() => setModalImage(null)}
              className="absolute -top-12 right-0 text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-8 h-8" />
            </button>
            <div className="flex-1 overflow-hidden rounded-lg bg-zinc-950 flex items-center justify-center border border-zinc-800">
              <img 
                src={modalImage.url} 
                alt={modalImage.angle} 
                className="max-w-full max-h-[80vh] object-contain" 
              />
            </div>
            <div className="mt-4 flex justify-between items-start text-white">
              <div>
                <h3 className="text-xl font-bold">{modalImage.angle}</h3>
                <p className="text-sm text-zinc-400 mt-1 max-w-2xl line-clamp-2">{modalImage.prompt}</p>
              </div>
              <a 
                href={modalImage.url} 
                download={`char-shift-${modalImage.angle.toLowerCase()}.png`}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download Original
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};