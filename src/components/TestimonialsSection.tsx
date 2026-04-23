import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { Star } from 'lucide-react';

// --- INTERFACES ---
interface Review {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
  avatar_url?: string; 
}

interface FloatingImage {
  id: string;
  src: string;
  fallbackSrc: string;
  alt: string;
  positionClasses: string; // Tailwind absolute positioning
  delay: number;
}

// --- DATA: Google Reviews Mockup (API Ready) ---
const fallbackReviews: Review[] = [
  { 
    id: "rev-1", 
    name: "Sarah Jenkins", 
    role: "Corporate Retreat", 
    text: "Guava Resort Butere exceeded all our expectations for our annual executive retreat. The transition to the Event Gardens was seamless. A true 5-star experience.", 
    rating: 5, 
    avatar_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop" 
  },
  { 
    id: "rev-2", 
    name: "David Ochieng", 
    role: "Local Guide", 
    text: "My family spent the weekend here and it was phenomenal. The staff treated us like royalty. We appreciated the proximity to the Nabongo Cultural Centre.", 
    rating: 5, 
    avatar_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop" 
  },
  { 
    id: "rev-3", 
    name: "Amina Yusuf", 
    role: "Leisure Guest", 
    text: "The Executive Suite is beautifully designed, offering the perfect blend of modern luxury and serene privacy. An unforgettable getaway.", 
    rating: 5, 
    avatar_url: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150&auto=format&fit=crop" 
  }
];

const IMAGEKIT_URL = import.meta.env.VITE_IMAGEKIT_URL || '';

// --- DATA: Floating Lifestyle Images ---
const backgroundImages: FloatingImage[] = [
  {
    id: 'img1',
    src: `${IMAGEKIT_URL}/images/accomodation/guest-smiling-while-holding-chmapgne.webp?tr=w-400,q-80`,
    fallbackSrc: '/images/accomodation/guest-smiling-while-holding-chmapgne.webp',
    alt: 'Guest celebrating',
    positionClasses: 'top-[5%] left-[5%] w-24 h-24 md:w-32 md:h-32',
    delay: 0.1
  },
  {
    id: 'img2',
    src: `${IMAGEKIT_URL}/images/pool/guest-seated-on-the-kids-pool-deck-laughing.webp?tr=w-400,q-80`,
    fallbackSrc: '/images/pool/guest-seated-on-the-kids-pool-deck-laughing.webp',
    alt: 'Guest laughing by the pool',
    positionClasses: 'top-[15%] left-[25%] hidden md:block md:w-40 md:h-32',
    delay: 0.3
  },
  {
    id: 'img3',
    src: `${IMAGEKIT_URL}/images/food/three-guests-enjoying-a-meal-in-the-outdoor-restaurant.webp?tr=w-400,q-80`,
    fallbackSrc: '/images/food/three-guests-enjoying-a-meal-in-the-outdoor-restaurant.webp',
    alt: 'Guests dining',
    positionClasses: 'top-[8%] right-[25%] hidden lg:block w-36 h-36',
    delay: 0.5
  },
  {
    id: 'img4',
    src: `${IMAGEKIT_URL}/images/guava-bar/guest-smiling-maggarita.webp?tr=w-400,q-80`,
    fallbackSrc: '/images/guava-bar/guest-smiling-maggarita.webp',
    alt: 'Guest at the bar',
    positionClasses: 'top-[12%] right-[5%] w-28 h-36 md:w-36 md:h-48',
    delay: 0.2
  },
  {
    id: 'img5',
    src: `${IMAGEKIT_URL}/images/hero/close-up-gazebo-table-with-food.webp?tr=w-400,q-80`,
    fallbackSrc: '/images/hero/close-up-gazebo-table-with-food.webp',
    alt: 'Gazebo dining',
    positionClasses: 'bottom-[15%] left-[8%] w-32 h-40 md:w-40 md:h-48',
    delay: 0.4
  },
  {
    id: 'img6',
    src: `${IMAGEKIT_URL}/images/play-area/children-on-bouncing-castle.webp?tr=w-400,q-80`,
    fallbackSrc: '/images/play-area/children-on-bouncing-castle.webp',
    alt: 'Children playing',
    positionClasses: 'bottom-[8%] left-[30%] hidden lg:block w-32 h-32',
    delay: 0.6
  },
  {
    id: 'img7',
    src: `${IMAGEKIT_URL}/images/guava-bar/bartender-making-drink.webp?tr=w-400,q-80`,
    fallbackSrc: '/images/guava-bar/bartender-making-drink.webp',
    alt: 'Bartender',
    positionClasses: 'bottom-[10%] right-[30%] hidden md:block md:w-32 md:h-32',
    delay: 0.3
  },
  {
    id: 'img8',
    src: `${IMAGEKIT_URL}/images/resort-img/events-ground.webp?tr=w-400,q-80`,
    fallbackSrc: '/images/resort-img/events-ground.webp',
    alt: 'Events ground',
    positionClasses: 'bottom-[5%] right-[5%] w-28 h-28 md:w-40 md:h-32',
    delay: 0.5
  }
];

const TestimonialsSection: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  // Fetch Google Reviews (Placeholder for API logic)
  useEffect(() => {
    const fetchGoogleReviews = async () => {
      try {
        // Await Google API call here in the future
        await new Promise(resolve => setTimeout(resolve, 1500)); 
        setReviews(fallbackReviews);
      } catch (error) {
        setReviews(fallbackReviews);
      } finally {
        setLoading(false);
      }
    };
    fetchGoogleReviews();
  }, []);

  // Auto-slide reviews
  useEffect(() => {
    if (reviews.length === 0) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % reviews.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [reviews]);

  const handleImageError = (id: string) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  const reviewVariants: Variants = {
    hidden: { opacity: 0, scale: 0.95, y: 10 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
    exit: { opacity: 0, scale: 0.95, y: -10, transition: { duration: 0.4 } }
  };

  if (loading) return null;

  return (
    <section className="relative bg-white py-24 min-h-[600px] md:min-h-[800px] overflow-hidden flex items-center justify-center">
      
      {/* BACKGROUND FLOATING IMAGES */}
      <div className="absolute inset-0 max-w-[1600px] mx-auto z-0 pointer-events-none">
        {backgroundImages.map((img) => (
          <motion.div
            key={img.id}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8, delay: img.delay, ease: "easeOut" }}
            className={`absolute rounded-2xl md:rounded-[2rem] overflow-hidden shadow-2xl border border-gray-100 ${img.positionClasses}`}
          >
            <img 
              src={imageErrors[img.id] ? img.fallbackSrc : img.src} 
              alt={img.alt} 
              onError={() => handleImageError(img.id)}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </motion.div>
        ))}
      </div>

      {/* CENTRAL CONTENT (THE REVIEWS) */}
      <div className="relative z-10 w-full max-w-3xl mx-auto px-6 flex flex-col items-center justify-center">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }} 
          transition={{ duration: 0.6 }}
          className="mb-8 text-center"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-gray-100 border border-gray-200 text-[10px] font-bold tracking-[0.2em] text-gray-600 uppercase mb-6 shadow-sm">
            Guest Testimonials
          </span>
        </motion.div>

        {/* REVIEW CAROUSEL */}
        <div className="w-full relative min-h-[350px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            {reviews.length > 0 && (
              <motion.div
                key={reviews[currentIndex].id}
                variants={reviewVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                // On mobile, we add a glass card so text doesn't clash with background images
                className="w-full text-center bg-white/90 backdrop-blur-md md:bg-transparent md:backdrop-blur-none p-8 md:p-0 rounded-[2.5rem] shadow-2xl border border-gray-100 md:shadow-none md:border-transparent"
              >
                
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light tracking-tight text-gray-900 leading-tight mb-8">
                  Heartfelt <span className="font-bold">Words</span>
                </h2>

                <div className="flex justify-center gap-1 text-yellow-500 mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={20} fill="currentColor" stroke="none" />
                  ))}
                </div>
                
                <p className="text-lg md:text-2xl text-gray-800 font-serif leading-relaxed italic mb-8 max-w-2xl mx-auto">
                  "{reviews[currentIndex].text}"
                </p>

                <div className="flex flex-col items-center gap-4">
                  <div className="h-16 w-16 rounded-full overflow-hidden ring-4 ring-gray-50 shadow-md bg-gray-100">
                    {reviews[currentIndex].avatar_url && (
                      <img src={reviews[currentIndex].avatar_url} alt={reviews[currentIndex].name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="text-center">
                    <h4 className="text-sm font-bold uppercase tracking-widest text-gray-900">{reviews[currentIndex].name}</h4>
                    <p className="text-[11px] text-gray-500 uppercase tracking-wider mt-1">{reviews[currentIndex].role}</p>
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* PAGINATION DOTS */}
        <div className="flex gap-2 mt-12 justify-center">
          {reviews.map((_, i) => (
            <button 
              key={i} 
              onClick={() => setCurrentIndex(i)}
              aria-label={`Go to review ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-500 ${i === currentIndex ? 'w-8 bg-yellow-600' : 'w-2 bg-gray-200 hover:bg-gray-300'}`} 
            />
          ))}
        </div>

      </div>
    </section>
  );
};

export default TestimonialsSection;