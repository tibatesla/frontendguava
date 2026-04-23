import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faExpandAlt, faImage, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';


// --- CONFIG ---
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

// --- TYPES ---
interface GalleryItem {
  id: number | string;
  category: string;
  src: string;
  title: string;
}

const GalleryPage: React.FC = () => {
  const [galleryImages, setGalleryImages] = useState<GalleryItem[]>([]);
  const [isLoadingGallery, setIsLoadingGallery] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedImg, setSelectedImg] = useState<number | string | null>(null);

 -
 // --- DATA FETCHING ---
  useEffect(() => {
    const fetchGalleryImages = async () => {
      setIsLoadingGallery(true);
      setError(null);

      try {
        const res = await fetch(`${BACKEND_URL}/api/gallery`);
        
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}: Failed to fetch gallery images`);
        }
        
        const responseData = await res.json();
        
        
        let galleryArray: any[] = [];

        // --- THE SMART EXTRACTOR ---
        if (Array.isArray(responseData)) {
          galleryArray = responseData; // If it's directly an array
        } else if (Array.isArray(responseData.data)) {
          galleryArray = responseData.data; // If it's { data: [...] }
        } else if (responseData.data && typeof responseData.data === 'object') {
          // If it's { data: { photos: [...] } }, let's find the array inside!
          const values = Object.values(responseData.data);
          const foundArray = values.find(val => Array.isArray(val));
          if (foundArray) {
            galleryArray = foundArray as any[];
          }
        }

        // Final check
        if (!Array.isArray(galleryArray) || galleryArray.length === 0) {
          console.warn("Could not find an array of images in the response.");
          galleryArray = []; 
        }

        const mappedGallery: GalleryItem[] = galleryArray.map((item: any, index: number) => {
          const imgUrl = item.imageUrl || item.url || item.src || item.image || item.file_path || '';
          
          const finalSrc = imgUrl.startsWith('http') 
            ? imgUrl 
            : `${BACKEND_URL}${imgUrl.startsWith('/') ? '' : '/'}${imgUrl}`;

          return {
            id: item._id || item.id || `gal-${index}`,
            category: item.category || 'Uncategorized',
            title: item.title || item.name || `Guava View ${index + 1}`,
            src: finalSrc
          };
        });

        setGalleryImages(mappedGallery);
      } catch (err: any) {
        console.error("Gallery Page Backend Sync Error:", err);
        setError(err.message || "An unexpected error occurred while loading the gallery.");
      } finally {
        setIsLoadingGallery(false);
      }
    };

    fetchGalleryImages();
    window.scrollTo(0, 0);
  }, []);

  // --- UI SIDE EFFECTS ---
  useEffect(() => {
    if (selectedImg !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [selectedImg]);

  // --- DERIVED STATE ---
  const categories = ['All', ...Array.from(new Set(galleryImages.map(img => img.category)))];

  const filteredImages = activeCategory === 'All' 
    ? galleryImages 
    : galleryImages.filter(img => img.category === activeCategory);

  // --- RENDER UI ---
  return (
    <div className="min-h-screen bg-gray-50 pb-24">
   

      {/* 1. HEADER SECTION */}
      <div className="pt-40 pb-12 px-6 lg:px-12 max-w-[1600px] mx-auto text-center">
        <motion.span 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[10px] font-bold uppercase tracking-[0.4em] text-yellow-600 mb-4 block"
        >
          Visual Journey
        </motion.span>
        <motion.h1 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl md:text-6xl font-light text-gray-900 leading-tight mb-8"
        >
          The Guava <span className="font-bold italic">Gallery</span>
        </motion.h1>

        {!isLoadingGallery && !error && galleryImages.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap justify-center gap-3"
          >
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 ${
                  activeCategory === category 
                    ? 'bg-black text-white shadow-md' 
                    : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-400 hover:text-black'
                }`}
              >
                {category}
              </button>
            ))}
          </motion.div>
        )}
      </div>

      {/* 2. MASONRY GRID SECTION */}
      <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
        {isLoadingGallery ? (
          <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className={`w-full bg-gray-200 rounded-2xl ${i % 3 === 0 ? 'h-[450px]' : i % 2 === 0 ? 'h-[300px]' : 'h-[250px]'}`}></div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-32 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <FontAwesomeIcon icon={faExclamationTriangle} className="text-4xl text-red-400 mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Could not load the gallery</h3>
            <p className="text-gray-500 max-w-md mx-auto">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-6 px-8 py-3 bg-black text-white text-xs font-bold uppercase tracking-widest rounded-full hover:bg-yellow-600 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="text-center py-32 text-gray-300">
            <FontAwesomeIcon icon={faImage} className="text-6xl mb-6" />
            <h3 className="text-2xl font-bold text-gray-900">No images available.</h3>
            <p className="mt-2 text-gray-500">Check back soon for new visuals of the resort!</p>
          </div>
        ) : (
          <motion.div layout className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
            <AnimatePresence mode="popLayout">
              {filteredImages.map((img) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  key={img.id} 
                  className="relative break-inside-avoid group cursor-pointer overflow-hidden rounded-2xl shadow-sm hover:shadow-xl transition-all" 
                  onClick={() => setSelectedImg(img.id)}
                >
                  <img 
                    src={img.src} 
                    alt={img.title} 
                    loading="lazy"
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105 bg-gray-100" 
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center">
                    <FontAwesomeIcon icon={faExpandAlt} className="text-white text-3xl mb-2 transform scale-75 group-hover:scale-100 transition-transform" />
                    <span className="text-white text-xs font-bold tracking-wider">{img.category}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* 3. LIGHTBOX MODAL */}
      <AnimatePresence>
        {selectedImg !== null && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[300] bg-black/95 flex items-center justify-center p-6 backdrop-blur-sm"
          >
            <button 
              onClick={() => setSelectedImg(null)} 
              className="absolute top-8 right-8 text-white/50 hover:text-white hover:rotate-90 transition-all z-50 p-4"
            >
              <FontAwesomeIcon icon={faTimes} size="2xl" />
            </button>
            <div className="relative w-full max-w-6xl flex items-center justify-center h-[90vh]">
              {galleryImages.filter(i => i.id === selectedImg).map(img => (
                <motion.div key={img.id} className="relative max-h-full max-w-full">
                  <motion.img 
                    initial={{ scale: 0.9, opacity: 0 }} 
                    animate={{ scale: 1, opacity: 1 }} 
                    src={img.src} 
                    alt={img.title} 
                    className="max-h-[85vh] w-auto object-contain shadow-2xl rounded-sm" 
                  />
                  <div className="absolute bottom-[-40px] left-0 right-0 text-center">
                    <p className="text-white text-sm font-bold tracking-wider">{img.title}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GalleryPage;