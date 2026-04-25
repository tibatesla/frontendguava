import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SlideItem {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  fallbackImage: string;
  location: string;
}

const IMAGEKIT_URL = import.meta.env.VITE_IMAGEKIT_URL || '';

const initialData: SlideItem[] = [
  { 
    id: 1, 
    title: "The Kids Pool", 
    subtitle: "FAMILY FUN", 
    description: "Safe, splashy, and supervised. A perfect aquatic playground for the little ones to cool off and enjoy.", 
    image: `${IMAGEKIT_URL}/images/pool/guest-floating-kidspool.webp?tr=w-1920,q-80`, 
    fallbackImage: "/images/pool/guest-floating-kidspool.webp",
    location: "Butere, Kakamega" 
  },
  { 
    id: 2, 
    title: "Private Gazebos", 
    subtitle: "RELAXATION", 
    description: "Unwind in our shaded private gazebos, perfect for intimate conversations, a quiet afternoon read, or private dining.", 
    image: `${IMAGEKIT_URL}/images/hero/close-up-of-gazebo.webp?tr=w-1920,q-80`,
    fallbackImage: "/images/hero/close-up-of-gazebo.webp",
    location: "Butere, Kakamega" 
  },
  { 
    id: 3, 
    title: "Kids Park", 
    subtitle: "PLAYGROUND", 
    description: "Endless entertainment with swings, slides, and fun activities designed to keep your children smiling all day.", 
    image: `${IMAGEKIT_URL}/images/play-area/children-on-merry-go-round.webp?tr=w-1920,q-80`, 
    fallbackImage: "/images/play-area/children-on-merry-go-round.webp",
    location: "Butere, Kakamega" 
  },
  { 
    id: 4, 
    title: "Gourmet Restaurant", 
    subtitle: "DINING", 
    description: "Savor expertly crafted local and international cuisines in our elegantly designed restaurant. A treat for every palate.", 
    image: `${IMAGEKIT_URL}/images/food/chef-performing-a-flambe.webp?tr=w-1920,q-80`, 
    fallbackImage: "/images/food/chef-performing-a-flambe.webp",
    location: "Butere, Kakamega" 
  },
  { 
    id: 5, 
    title: "Luxury Accommodation", 
    subtitle: "STAY WITH US", 
    description: "Experience unparalleled comfort in our modern, fully-equipped suites and family villas tailored for the perfect getaway.", 
    image: `${IMAGEKIT_URL}/images/accomodation/mordern-room.webp?tr=w-1920,q-80`, 
    fallbackImage: "/images/accomodation/mordern-room.webp",
    location: "Butere, Kakamega" 
  },
  { 
    id: 6, 
    title: "Conference Rooms", 
    subtitle: "BUSINESS & EVENTS", 
    description: "Host your meetings in our state-of-the-art facilities equipped with fast Wi-Fi and premium audio-visual technology.", 
    image: `${IMAGEKIT_URL}/images/confrence-room/conference-room-overview.webp?tr=w-1920,q-80`, 
    fallbackImage: "/images/confrence-room/conference-room-overview.webp",
    location: "Butere, Kakamega" 
  },
  { 
    id: 7, 
    title: "Event Gardens", 
    subtitle: "CELEBRATIONS", 
    description: "Picturesque, lush gardens providing the perfect backdrop for weddings, parties, and exclusive corporate retreats.", 
    image: `${IMAGEKIT_URL}/images/resort-img/events-ground.webp?tr=w-1920,q-80`, 
    fallbackImage: "/images/resort-img/events-ground.webp",
    location: "Butere, Kakamega" 
  },
  { 
    id: 8, 
    title: "The Grand Bar", 
    subtitle: "NIGHTLIFE", 
    description: "Unwind with our signature cocktails and premium spirits in an ambient, sophisticated setting.", 
    image: `${IMAGEKIT_URL}/images/guava-bar/guava-bar.webp?tr=w-1920,q-80`, 
    fallbackImage: "/images/guava-bar/guava-bar.webp",
    location: "Butere, Kakamega" 
  }
];

const Hero: React.FC = () => {
  const [items, setItems] = useState<SlideItem[]>(initialData);
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});

  const handleNext = useCallback(() => {
    setItems((prev) => [...prev.slice(1), prev[0]]);
  }, []);

  const handlePrev = useCallback(() => {
    setItems((prev) => [prev[prev.length - 1], ...prev.slice(0, prev.length - 1)]);
  }, []);

  // Auto-slide effect (7 seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      handleNext();
    }, 7000);
    return () => clearInterval(timer);
  }, [handleNext, items]);

  const handleImageError = (id: number) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section className="relative h-screen w-full overflow-hidden bg-[#0a0a0a] text-white">
      
      {/* 1. SMOOTH EXPANDING BACKGROUND IMAGE */}
      <AnimatePresence>
        <motion.div
          key={items[0].id}
          initial={{ opacity: 0, scale: 1.05 }} 
          animate={{ opacity: 1, scale: 1 }}    
          exit={{ opacity: 0 }}                 
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0 z-0"
        >
          <img
            src={imageErrors[items[0].id] ? items[0].fallbackImage : items[0].image}
            alt={items[0].title}
            onError={() => handleImageError(items[0].id)}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-transparent md:bg-gradient-to-r md:from-black/70 md:via-black/10 md:to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* 2. POP-IN MAIN CONTENT */}
      <div className="absolute inset-0 flex flex-col justify-start pt-[25vh] md:pt-0 md:justify-center px-6 md:px-16 lg:px-24 w-full lg:w-[55%] xl:w-1/2 z-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={items[0].id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.5, staggerChildren: 0.1 }}
            className="flex flex-col pr-2 md:pr-4"
          >
            <motion.span 
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
              className="mb-2 md:mb-4 text-[10px] md:text-xs font-bold tracking-[0.4em] text-yellow-500 uppercase drop-shadow-md"
            >
              {items[0].subtitle}
            </motion.span>

            <motion.h2 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="mb-4 md:mb-6 text-4xl sm:text-5xl md:text-6xl lg:text-6xl xl:text-7xl 2xl:text-8xl font-black uppercase tracking-tighter leading-none drop-shadow-lg break-words"
            >
              {items[0].title}
            </motion.h2>

            <motion.p 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
              className="hidden md:block mb-8 max-w-md text-sm leading-relaxed text-gray-100 opacity-95 drop-shadow-md"
            >
              {items[0].description}
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="flex items-center gap-6 mt-2 md:mt-0"
            >
                <button className="group relative flex items-center gap-3 border border-white/40 px-6 py-3 text-[10px] font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300 backdrop-blur-sm">
                   <span>Discover</span>
                   <div className="h-2 w-2 rounded-full bg-yellow-500 group-hover:bg-black transition-colors" />
                </button>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 3. THE QUEUE (SMOOTH SLIDING CARDS) */}
      <div className="absolute bottom-24 md:bottom-20 right-4 md:right-10 z-30 flex gap-3 md:gap-4 justify-end">
        <AnimatePresence mode="popLayout">
          {items.slice(1, 4).map((item) => (
            <motion.div 
              key={item.id}
              layout 
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              onClick={() => {
                  const targetIndex = items.findIndex(i => i.id === item.id);
                  setItems((prev) => [...prev.slice(targetIndex), ...prev.slice(0, targetIndex)]);
              }}
              className="group relative h-32 w-24 sm:h-40 sm:w-28 md:h-64 md:w-44 flex-shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-white/10 shadow-2xl"
            >
              <motion.img 
                  src={imageErrors[item.id] ? item.fallbackImage : item.image}
                  onError={() => handleImageError(item.id)}
                  className="h-full w-full object-cover" 
                  alt={item.title} 
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.4 }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent pointer-events-none" />
              <div className="absolute bottom-3 md:bottom-4 left-3 md:left-4 right-3 md:right-4 pointer-events-none">
                <p className="hidden md:block text-[8px] uppercase tracking-widest text-gray-300">{item.location}</p>
                <h3 className="text-[8px] sm:text-[10px] md:text-xs font-bold uppercase leading-tight md:mt-1 text-white">{item.title}</h3>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* 4. CONTROLS WITH POP-IN ANIMATION */}
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.8 }}
        className="absolute bottom-8 left-6 md:bottom-10 md:left-24 z-40 flex items-center gap-8"
      >
        <div className="flex gap-3 md:gap-4">
            <button aria-label="Previous slide" onClick={handlePrev} className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full border border-white/30 hover:bg-white hover:text-black transition-all bg-black/30 backdrop-blur-md md:bg-transparent md:backdrop-blur-none">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <button aria-label="Next slide" onClick={handleNext} className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full border border-white/30 hover:bg-white hover:text-black transition-all bg-black/30 backdrop-blur-md md:bg-transparent md:backdrop-blur-none">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6"/></svg>
            </button>
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;