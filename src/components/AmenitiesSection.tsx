import React, { useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const IMAGEKIT_URL = import.meta.env.VITE_IMAGEKIT_URL || '';

const amenitiesData = [
  { 
    id: 'accommodation',
    title: 'Luxury Accommodation', 
    intro: 'Retreat into our serene, modern suites featuring plush beds, bespoke furnishings, and breathtaking views designed for your ultimate comfort and uninterrupted relaxation.',
    image: `${IMAGEKIT_URL}/images/accomodation/mordern-room.webp?tr=w-800,q-80`, 
    fallbackImage: '/images/accomodation/mordern-room.webp',
    link: '/rooms'
  },
  { 
    id: 'dining',
    title: 'Fine Dining Restaurant', 
    intro: 'Embark on a gastronomic journey with our executive chefs, savoring authentic Kenyan flavors flawlessly blended with contemporary international cuisine in an elegant setting.',
    image: `${IMAGEKIT_URL}/images/food/meatPotatoewedges.webp?tr=w-800,q-80`, 
    fallbackImage: '/images/food/meatPotatoewedges.webp',
    link: '/dining'
  },
  { 
    id: 'bar',
    title: 'The Guava Bar', 
    intro: 'Sip on locally inspired craft cocktails and premium imported spirits in our ambient lounge—the perfect relaxed setting to recount the day’s adventures or start your evening.',
    image: `${IMAGEKIT_URL}/images/food/mojito.webp?tr=w-800,q-80`, 
    fallbackImage: '/images/food/mojito.webp',
    link: '/experience' 
  },
  { 
    id: 'gardens',
    title: 'Event Gardens', 
    intro: 'Host unforgettable celebrations on our sprawling, manicured lawns, offering a stunning natural backdrop perfect for picturesque weddings, outdoor galas, and serene morning strolls.',
    image: `${IMAGEKIT_URL}/images/resort-img/events-ground.webp?tr=w-800,q-80`, 
    fallbackImage: '/images/resort-img/events-ground.webp',
    link: '/experience'
  },
  { 
    id: 'conference',
    title: 'Conference Rooms', 
    intro: 'Elevate your business gatherings in our state-of-the-art conference rooms, equipped with high-speed Wi-Fi, premium audio-visual technology, and ergonomic seating for ultimate productivity.',
    image: `${IMAGEKIT_URL}/images/confrence-room/conference-room-overview.webp?tr=w-800,q-80`, 
    fallbackImage: '/images/confrence-room/conference-room-overview.webp',
    link: '/corporate'
  },
  { 
    id: 'kids',
    title: 'Kids Park', 
    intro: 'A secure, fully supervised play area featuring interactive climbing frames and creative activities, giving parents total peace of mind while the little ones burn off energy.',
    image: `${IMAGEKIT_URL}/images/play-area/children-swings.webp?tr=w-800,q-80`, 
    fallbackImage: '/images/play-area/children-swings.webp',
    link: '/experience'
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 50, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { duration: 0.8, ease: "easeOut" } 
  }
};

const AmenitiesSection: React.FC = () => {
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  const handleImageError = (id: string) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section className="py-32 px-6 md:px-16 lg:px-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div>
            <motion.span 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-[10px] font-bold tracking-[0.4em] text-yellow-600 uppercase mb-4 block"
            >
              Resort Amenities
            </motion.span>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-light text-gray-900 leading-tight"
            >
              Everything You Need <br className="hidden md:block" />
              <span className="font-bold italic">In One Place</span>
            </motion.h2>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <p className="text-gray-500 max-w-sm text-sm lg:text-base leading-relaxed border-l-2 border-yellow-500 pl-4">
              From corporate productivity to family fun, Guava Resort Butere is equipped to make every moment of your stay exceptional.
            </p>
          </motion.div>
        </div>

        {/* Image Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {amenitiesData.map((amenity) => (
            <motion.div 
              key={amenity.id}
              variants={itemVariants}
              whileHover={{ y: -10 }}
              className="group relative h-[450px] md:h-[500px] w-full overflow-hidden rounded-[2rem] cursor-pointer shadow-sm hover:shadow-2xl transition-all duration-500"
            >
              {/* Background Image with Fallback Logic */}
              <img 
                src={imageErrors[amenity.id] ? amenity.fallbackImage : amenity.image} 
                alt={amenity.title} 
                onError={() => handleImageError(amenity.id)}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                loading="lazy"
              />
              
              {/* Gradient Overlay for Text Readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-500" />

              {/* Text Content */}
              <div className="absolute inset-0 p-8 flex flex-col justify-end transform transition-transform duration-500 group-hover:-translate-y-2">
                <h3 className="text-2xl font-bold text-white mb-3 tracking-wide">
                  {amenity.title}
                </h3>
                
                <p className="text-gray-300 text-sm leading-relaxed mb-6 line-clamp-3 opacity-90">
                  {amenity.intro}
                </p>
                
                {/* Button / Link */}
                <Link 
                  to={amenity.link}
                  className="w-fit flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-white hover:text-yellow-400 transition-colors"
                >
                  See More
                  <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center group-hover:bg-yellow-400 group-hover:text-black transition-all duration-300">
                    <ArrowRight size={14} className="transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
};

export default AmenitiesSection;