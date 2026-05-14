import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, type Variants } from 'framer-motion';
import { Utensils, Coffee, Wine, Clock, Download } from 'lucide-react';
import { Link } from 'react-router-dom';

// ─── BULLETPROOF IMAGE COMPONENT (PROD READY) ────
// Tries VITE_BACKEND_URL + ImageKit first. If it fails, instantly switches to local fallback.
const CloudImage = ({ path, alt, className }: { path: string, alt: string, className?: string }) => {
  const [hasError, setHasError] = useState(false);
  
  // Pulls securely from your .env file
  const imageKitUrl = import.meta.env.VITE_IMAGEKIT_URL;
  const primarySrc = `${imageKitUrl}/images/${path}?tr=w-800,q-80`;
  const fallbackSrc = `/images/${path}`;

  return (
    <img 
      src={hasError ? fallbackSrc : primarySrc} 
      alt={alt} 
      className={className} 
      onError={() => setHasError(true)} 
      loading="lazy"
    />
  );
};

// ─── DATA STRUCTURES ────
const diningVenues = [
  {
    id: 'guava-tree-cafe',
    name: 'Guava Tree Cafe',
    description: 'Our signature all-day dining venue. Start your morning with our complimentary full English breakfast, and return later for a curated menu of continental classics and authentic Kenyan cuisine prepared with locally sourced ingredients.',
    icon: <Utensils className="w-6 h-6" />,
    image: 'food/three-guests-enjoying-a-meal-in-the-outdoor-restaurant.webp',
    hours: '6:30 AM - 10:00 PM',
  },
  {
    id: 'guava-bar',
    name: 'The Guava Bar & Lounge',
    description: 'A sophisticated sanctuary for the modern professional. Enjoy masterfully crafted cocktails, premium spirits, and a relaxed atmosphere perfect for the nightly Manager\'s Reception or unwinding after a long day of meetings.',
    icon: <Wine className="w-6 h-6" />,
    image: 'guava-bar/guava-bar.webp',
    hours: '12:00 PM - Late',
  },
  {
    id: 'outdoor-gazebo',
    name: 'Gazebo & Garden Dining',
    description: 'Experience the beauty of Butere while you dine. Our lush outdoor seating and private gazebos offer an intimate setting for romantic dinners, casual lunches, or enjoying our signature weekend grills.',
    icon: <Coffee className="w-6 h-6" />,
    image: 'food/close-up-gazebo-table.webp',
    hours: '11:00 AM - 9:00 PM',
  }
];

const menuHighlights = [
  {
    category: 'Signature Breakfast',
    name: 'Classic Guava Breakfast',
    desc: 'Two sausages, two eggs, bacon strips, sautéed mushrooms, baked beans, and fresh fruit.',
    image: 'food/breakfast-platter.webp',
    price: 'Ksh 900'
  },
  {
    category: 'From The Grill',
    name: 'Premium Skewers (3 Pcs)',
    desc: 'Expertly roasted meats and skewers prepared over an open flame.',
    image: 'food/skewer.webp',
    price: 'Ksh 500'
  },
  {
    category: 'Local Heritage',
    name: 'Aliya / Eshiango Stew',
    desc: 'Rich, slow-cooked local delicacies served with fresh ugali or rice.',
    image: 'food/traditionalStews.webp',
    price: 'Ksh 500'
  },
  {
    category: 'Mixology',
    name: 'Strawberry Margarita',
    desc: 'Tequila, lime juice and rum blended with fresh strawberry purée.',
    image: 'guava-bar/crimson-magarrita.webp',
    price: 'Ksh 500'
  }
];

// Content for the 20-image Bento Box grid
const tastingImages = [
  { path: "food/steak_potatoes.webp", alt: "Steak and Potatoes", span: "col-span-2 row-span-2" },
  { path: "guava-bar/guest-at-bar-drinking-magarita.webp", alt: "Guest enjoying drink", span: "col-span-1 row-span-2" },
  { path: "food/mojito1.webp", alt: "Mojito Cocktail", span: "col-span-1 row-span-1" },
  { path: "food/salad1.webp", alt: "Fresh Salad", span: "col-span-1 row-span-1" },
  { path: "food/waiter-serving-outdoor-meal.webp", alt: "Waiter serving meal", span: "col-span-2 row-span-1" },
  { path: "guava-bar/focused-shot-of-barkeeps-hand.webp", alt: "Focused shot of barkeep's hand", span: "col-span-1 row-span-1" },
  { path: "food/clubsandwitchfries.webp", alt: "Club Sandwich and Fries", span: "col-span-1 row-span-1" },
  { path: "food/breakfast-platter.webp", alt: "Breakfast Platter", span: "col-span-1 row-span-2" },
  { path: "food/skewer.webp", alt: "Fresh Skewers", span: "col-span-1 row-span-1" },
  { path: "food/traditionalStews.webp", alt: "Traditional Kenyan Stews", span: "col-span-2 row-span-2" },
  { path: "food/ugail-soup.webp", alt: "Ugali and Soup", span: "col-span-1 row-span-1" },
  { path: "guava-bar/crimson-magarrita.webp", alt: "Crimson Margarita", span: "col-span-1 row-span-1" },
  { path: "food/chef-performing-a-flambe.webp", alt: "Chef performing a flambe", span: "col-span-1 row-span-1" },
  { path: "food/three-guests-enjoying-a-meal-in-the-outdoor-restaurant.webp", alt: "Guests enjoying an outdoor meal", span: "col-span-1 row-span-1" },
  { path: "food/close-up-gazebo-table.webp", alt: "Gazebo dining table", span: "col-span-2 row-span-1" },
  { path: "guava-bar/guava-bar.webp", alt: "Guava Bar interior", span: "col-span-2 row-span-1" },
  { path: "guava-bar/bartender-making-drink.webp", alt: "Bartender crafting a drink", span: "col-span-1 row-span-1" },
  { path: "food/cherrydrink.webp", alt: "Refreshing Cherry Drink", span: "col-span-1 row-span-1" },
  { path: "food/friesPlatter.webp", alt: "Fries Platter", span: "col-span-1 row-span-1" },
  { path: "food/meatPotatoewedges.webp", alt: "Meat and Potato Wedges", span: "col-span-1 row-span-1" }
];

const DiningPage: React.FC = () => {
  const fadeUp: Variants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  // --- AEO & GEO Structured Data (JSON-LD) ---
  const diningSchema = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "name": "Guava Resort Dining & Bars",
    "image": "https://www.guavaresort.com/images/food/three-guests-enjoying-a-meal-in-the-outdoor-restaurant.webp",
    "description": "Experience a vibrant fusion of authentic Kenyan heritage and sophisticated continental dining. Featuring the Guava Tree Cafe, The Guava Bar & Lounge, and Gazebo outdoor dining.",
    "url": "https://www.guavaresort.com/dining",
    "telephone": "+254794518304",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Marama Central",
      "addressLocality": "Butere",
      "addressRegion": "Kakamega County",
      "addressCountry": "KE"
    },
    "servesCuisine": ["Kenyan", "Continental"],
    "hasMenu": "https://www.guavaresort.com/dining",
    "priceRange": "$$"
  };

  return (
    <div className="min-h-screen bg-stone-50 overflow-x-hidden selection:bg-[#D4AF37] selection:text-black">
      
      <Helmet>
        {/* Core SEO */}
        <title>Dining & Culinary Experience | Guava Resort Butere</title>
        <meta name="description" content="Savor authentic Kenyan heritage and sophisticated continental dining at Guava Resort Butere. Discover our Guava Tree Cafe, Bar & Lounge, and Gazebo dining venues." />
        <meta name="keywords" content="Guava Resort dining, Butere restaurants, Kakamega restaurants, Kenyan cuisine, Guava Tree Cafe, Guava Bar and Lounge" />
        <link rel="canonical" href="https://www.guavaresort.com/dining" />

        {/* Open Graph / Social Media */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.guavaresort.com/dining" />
        <meta property="og:title" content="Dining & Culinary Experience | Guava Resort" />
        <meta property="og:description" content="Experience authentic Kenyan heritage and sophisticated continental dining at our exclusive resort venues." />
        <meta property="og:image" content="https://www.guavaresort.com/images/food/three-guests-enjoying-a-meal-in-the-outdoor-restaurant.webp" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Dining at Guava Resort" />
        <meta name="twitter:description" content="Taste the culture. Authentic Kenyan heritage meets sophisticated continental dining." />
        <meta name="twitter:image" content="https://www.guavaresort.com/images/food/three-guests-enjoying-a-meal-in-the-outdoor-restaurant.webp" />

        {/* Inject AEO/GEO JSON-LD Schema */}
        <script type="application/ld+json">
          {JSON.stringify(diningSchema)}
        </script>
      </Helmet>

      {/* ══════════════════════ HERO SECTION ══════════════════════ */}
      <section className="relative h-[80vh] flex items-center justify-center bg-black overflow-hidden">
        <div className="absolute inset-0 z-0">
          <CloudImage 
            path="food/chef-performing-a-flambe.webp" 
            alt="Chef preparing food" 
            className="w-full h-full object-cover opacity-60 scale-105" 
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />
        </div>

        <div className="relative z-20 w-full max-w-5xl mx-auto px-6 text-center pt-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <span className="text-[#D4AF37] font-black tracking-[0.5em] uppercase text-xs md:text-sm mb-6 block drop-shadow-lg">
              Culinary Excellence
            </span>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif text-white leading-tight drop-shadow-2xl">
              Taste the <span className="italic text-[#D4AF37]">Culture.</span>
            </h1>
            <p className="mt-8 text-stone-300 max-w-2xl mx-auto text-lg md:text-xl font-light leading-relaxed">
              A vibrant fusion of authentic Kenyan heritage and sophisticated continental dining. Whether you are retreating to one of our <Link to="/rooms" className="text-white font-medium underline decoration-[#D4AF37] decoration-2 underline-offset-4 hover:text-[#D4AF37] transition-colors">boutique suites</Link> or looking to <Link to="/contact" className="text-white font-medium underline decoration-[#D4AF37] decoration-2 underline-offset-4 hover:text-[#D4AF37] transition-colors">reserve a table</Link> for an evening event, our doors are open.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ VENUES SECTION ══════════════════════ */}
      <section className="py-32 px-6 md:px-16 lg:px-24 bg-white">
        <div className="max-w-7xl mx-auto space-y-32">
          {diningVenues.map((venue, index) => {
            const isEven = index % 2 === 0;
            return (
              <motion.div 
                key={venue.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={staggerContainer}
                className={`flex flex-col lg:flex-row gap-16 items-center ${isEven ? '' : 'lg:flex-row-reverse'}`}
              >
                {/* Image Side */}
                <motion.div variants={fadeUp} className="w-full lg:w-1/2 relative">
                  <div className="relative h-[400px] md:h-[550px] w-full rounded-2xl overflow-hidden shadow-2xl z-10 group">
                    <CloudImage 
                      path={venue.image} 
                      alt={venue.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                    />
                  </div>
                  {/* Decorative background block */}
                  <div className={`absolute top-8 ${isEven ? '-left-8' : '-right-8'} w-full h-full bg-stone-100 rounded-2xl z-0`} />
                </motion.div>

                {/* Text Side */}
                <motion.div variants={fadeUp} className="w-full lg:w-1/2 flex flex-col justify-center">
                  <div className="w-12 h-12 bg-stone-50 rounded-full flex items-center justify-center text-[#D4AF37] mb-6 shadow-sm border border-stone-100">
                    {venue.icon}
                  </div>
                  <h2 className="text-4xl md:text-5xl font-serif text-stone-900 mb-6 leading-tight">
                    {venue.name}
                  </h2>
                  <p className="text-lg text-stone-600 leading-relaxed mb-8">
                    {venue.description}
                  </p>
                  
                  <div className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-stone-500 bg-stone-50 w-fit px-6 py-3 rounded-full border border-stone-200">
                    <Clock className="w-4 h-4 text-[#D4AF37]" />
                    {venue.hours}
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </section>

{/* ══════════════════════ MENU HIGHLIGHTS ══════════════════════ */}
      <section className="py-32 bg-stone-900 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-16 lg:px-24">
          
          <div className="flex flex-col items-center text-center mb-20">
            <span className="text-[#D4AF37] font-black tracking-[0.5em] uppercase text-xs md:text-sm mb-4 block">
              Curated Selection
            </span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif mb-6">
              Menu <span className="italic text-[#D4AF37]">Highlights</span>
            </h2>
            <div className="w-16 h-[2px] bg-[#D4AF37] mb-8"></div>
            
            {/* --- DOWNLOAD MENU BUTTON --- */}
            {/* Make sure Menu.pdf is placed inside your public/ folder! */}
            <a 
              href="/Menu.pdf" 
              download="Guava_Resort_Menu.pdf"
              className="inline-flex items-center gap-3 px-8 py-4 bg-[#D4AF37] text-black font-bold uppercase tracking-widest text-sm rounded-full hover:bg-white hover:scale-105 transition-all duration-300 shadow-xl"
            >
              <Download size={18} />
              Download Full Menu
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {menuHighlights.map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="group cursor-pointer flex flex-col h-full"
              >
                <div className="relative h-72 w-full rounded-2xl overflow-hidden mb-6">
                  <CloudImage 
                    path={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100" 
                  />
                 <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center gap-2">
  <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37] bg-black/60 px-3 py-1.5 rounded-full backdrop-blur-md truncate">
    {item.category}
  </span>
  <span className="text-base font-bold text-white bg-black/60 px-3 py-1 rounded-lg backdrop-blur-md whitespace-nowrap shrink-0">
    {item.price}
  </span>
</div>
</div>
                <h3 className="text-xl font-serif mb-2 group-hover:text-[#D4AF37] transition-colors">{item.name}</h3>
                <p className="text-stone-400 text-sm leading-relaxed mb-4 flex-grow">{item.desc}</p>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

      {/* ══════════════════════ MASSIVE VISUAL TASTING (20-IMAGE BENTO BOX) ══════════════════════ */}
      <section className="py-32 bg-stone-50">
        <div className="max-w-7xl mx-auto px-6 md:px-16 lg:px-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-serif text-stone-900 mb-4">A Visual Tasting</h2>
            <p className="text-stone-500 max-w-xl mx-auto">Immerse yourself in the flavors, colors, and vibrant atmosphere waiting for you at Guava Resort.</p>
          </div>

          {/* Complex Editorial Bento Box Grid Layout
            Uses varied row and column spans across a 4-column structure (md+)
            Provides subtle zoom motion on hover for every image.
          */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[150px] sm:auto-rows-[200px] md:auto-rows-[250px]">
            
            {tastingImages.map((img, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.7, delay: i * 0.05 }}
                whileHover={{ scale: 1.05 }}
                className={`rounded-2xl overflow-hidden shadow-sm group cursor-pointer ${img.span}`}
              >
                <CloudImage 
                  path={img.path} 
                  alt={img.alt} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                />
              </motion.div>
            ))}

          </div>
        </div>
      </section>

    </div>
  );
};

export default DiningPage;