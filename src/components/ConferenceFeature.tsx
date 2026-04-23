import React from 'react';
import { motion } from 'framer-motion';
import { Utensils, Mic, Droplets } from 'lucide-react';
import { ImageStack, type ImageData } from './ui/polaroid-flick-through';

interface FeatureItem {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  description: string;
  polaroidImages: ImageData[];
  features: string[];
}

const IMAGEKIT_URL = import.meta.env.VITE_IMAGEKIT_URL || '';

const featuresData: FeatureItem[] = [
  {
    icon: <Utensils strokeWidth={1.5} size={28} />,
    title: "Dining Experience",
    subtitle: "Culinary Excellence",
    description: "Savor gourmet dishes meticulously prepared by our world-class chefs. We blend locally sourced ingredients with international techniques to offer an unforgettable journey for your palate.",
    polaroidImages: [
      { id: "d1", src: "/images/food/IMG_8908_Original_TIFF.webp", fallbackSrc: "/images/food/IMG_8908_Original_TIFF.webp", alt: "Gourmet Plating" },
      { id: "d2", src: "/images/food/waiter-serving-outdoor-meal.webp", fallbackSrc: "/images/food/waiter-serving-outdoor-meal.webp", alt: "Outdoor Dining" },
      { id: "d3", src: "/images/guava-bar/crimson-magarrita.webp", fallbackSrc: "/images/guava-bar/crimson-magarrita.webp", alt: "Signature Cocktails" },
    ],
    features: ["Locally Sourced Farm-to-Table Ingredients", "Flexible A-La-Carte & Premium Buffet Options", "Exclusive Signature Cocktail Bar"]
  },
  {
    icon: <Mic strokeWidth={1.5} size={28} />,
    title: "Conference Rooms",
    subtitle: "Professional Meetings",
    description: "Elevate your corporate events in our highly versatile spaces. We offer two premium indoor halls (Capacity: 30 each) and a beautiful outdoor pavilion (Capacity: 50) designed to inspire productivity.",
    polaroidImages: [
      { id: "c1", src: "/images/confrence-room/conference-room-overview.webp", fallbackSrc: "/images/confrence-room/conference-room-overview.webp", alt: "Indoor Hall" },
      { id: "c2", src: "/images/confrence-room/circular-conference-room-edge-dim-lighting.webp", fallbackSrc: "/images/confrence-room/circular-conference-room-edge-dim-lighting.webp", alt: "Boardroom Setup" },
      { id: "c3", src: "/images/confrence-room/confrenceroom-big-window.webp", fallbackSrc: "/images/confrence-room/confrenceroom-big-window.webp", alt: "Natural Light" },
    ],
    features: ["Advanced Audio-Visual & Projection Systems", "Uninterrupted High-Speed Corporate Wi-Fi", "Dedicated On-Site Event Coordinators"]
  },
  {
    icon: <Droplets strokeWidth={1.5} size={28} />,
    title: "Blue Pool Oasis",
    subtitle: "Absolute Relaxation",
    description: "Unwind by our tranquil, crystal-clear pool. Immerse yourself in serenity, soak up the afternoon sun, and enjoy refreshing artisanal beverages delivered directly to your lounger.",
    polaroidImages: [
      { id: "p1", src: "/images/pool/guest-seated-pool-deck.webp", fallbackSrc: "/images/pool/guest-seated-pool-deck.webp", alt: "Poolside Relaxing" },
      { id: "p2", src: "/images/pool/far-shot-kidspool.webp", fallbackSrc: "/images/pool/far-shot-kidspool.webp", alt: "Blue Oasis" },
      { id: "p3", src: "/images/pool/guest-floating-kidspool.webp", fallbackSrc: "/images/pool/guest-floating-kidspool.webp", alt: "Refreshing Swim" },
    ],
    features: ["Premium Poolside Bar & Beverage Service", "Plush, Ergonomic Sun Loungers", "Complimentary Fresh Towel Service"]
  }
];

const ConferenceFeature: React.FC = () => {
  return (
    <section className="bg-white py-24 lg:py-32 px-6 md:px-16 lg:px-24 overflow-hidden">
      <div className="max-w-7xl mx-auto space-y-32 lg:space-y-40">
        
        {featuresData.map((feature, index) => (
          <motion.div 
            key={feature.title}
            className={`flex flex-col lg:flex-row items-center gap-12 lg:gap-24 ${
              index % 2 === 1 ? 'lg:flex-row-reverse' : ''
            }`}
            initial={{ opacity: 0, y: 80 }} 
            whileInView={{ opacity: 1, y: 0 }} 
            viewport={{ amount: 0.2, once: false }} 
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            
            {/* LEFT SIDE: Text Content */}
            <div className="flex-1 w-full z-10 lg:py-10">
              
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-yellow-50 flex items-center justify-center text-yellow-600 mb-6 md:mb-8 shadow-sm border border-yellow-100/50">
                {feature.icon}
              </div>

              <div className="mb-6">
                <span className="text-[10px] md:text-[11px] font-bold tracking-[0.3em] text-yellow-600 uppercase mb-3 md:mb-4 block">
                  {feature.subtitle}
                </span>
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl font-light text-gray-900 leading-[1.1]">
                  <span className="font-bold">{feature.title}</span>
                </h2>
              </div>
              
              <p className="text-gray-600 text-sm md:text-base leading-relaxed mb-8 md:mb-10 lg:pr-12">
                {feature.description}
              </p>
              
              <div className="pt-8 border-t border-gray-100">
                <ul className="space-y-5">
                  {feature.features.map(f => (
                    <li key={f} className="flex items-start gap-3 md:gap-4">
                      <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-yellow-500 shrink-0 shadow-[0_0_8px_rgba(234,179,8,0.6)]"></div>
                      <div>
                        <span className="block font-bold text-gray-900 text-[13px] md:text-sm tracking-wide uppercase">{f}</span>
                        <span className="block text-gray-500 text-xs md:text-sm mt-1">Curated specifically for your ultimate comfort.</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
            
            {/* RIGHT SIDE: Animated Polaroid Stack */}
            <div className="flex-1 w-full relative flex items-center justify-center min-h-[450px] md:min-h-[500px] mt-8 lg:mt-0">
               <div className="relative w-full">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 md:w-80 md:h-80 bg-gray-50 rounded-full blur-3xl opacity-80 pointer-events-none"></div>
                  
                 <ImageStack 
                    images={feature.polaroidImages} 
                    seed={index * 1234} 
                    urlEndpoint={IMAGEKIT_URL} 
                  />
                  
                  <p className="absolute -bottom-6 md:-bottom-10 left-0 right-0 text-center text-[9px] md:text-[10px] font-bold tracking-widest uppercase text-gray-400 pointer-events-none">
                    Click images to reshuffle
                  </p>
               </div>
            </div>
            
          </motion.div>
        ))}
        
      </div>
    </section>
  );
};

export default ConferenceFeature;