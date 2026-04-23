import React, { useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import { MapPin, Smile, Utensils, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

// ─── BULLETPROOF IMAGE COMPONENT ────
const CloudImage = ({ path, alt, className }: { path: string, alt: string, className?: string }) => {
  const [hasError, setHasError] = useState(false);
  
  // Correctly pulling the ImageKit URL from your environment variables
  const imageKitUrl = import.meta.env.VITE_IMAGEKIT_URL;
  
  // The clean local fallback
  const fallbackSrc = `/images/${path}`;
  
  // Only attempt the CDN if the environment variable actually exists AND hasn't errored out yet
  const shouldUseCDN = Boolean(imageKitUrl) && !hasError;
  const primarySrc = shouldUseCDN ? `${imageKitUrl}/images/${path}?tr=w-1200,q-80` : fallbackSrc;

  return (
    <img 
      src={primarySrc} 
      alt={alt} 
      className={className} 
      onError={() => setHasError(true)} 
      loading="lazy"
    />
  );
};

// ─── SEO/GEO SCHEMA ────
const generateLifestyleSchema = () => {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Resort",
    "name": "Guava Resort Butere",
    "description": "Authentic Western Kenya experiences. Featuring children's swimming pools, dedicated playgrounds, candid family dining, and cultural tours near Nabongo Centre.",
    "url": "https://www.guavaresortbutere.com/experience",
    "image": "https://www.guavaresortbutere.com/images/pool/guest-floating-kidspool.webp",
    "location": {
      "@type": "Place",
      "name": "Butere",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Butere",
        "addressRegion": "Kakamega County",
        "addressCountry": "KE"
      }
    },
    "amenityFeature": [
      { "@type": "LocationFeatureSpecification", "name": "Candid Family Dining", "value": "True" },
      { "@type": "LocationFeatureSpecification", "name": "Secure Children's Play Area with Bouncing Castle", "value": "True" },
      { "@type": "LocationFeatureSpecification", "name": "Western Kenya Cultural Concierge", "value": "True" }
    ],
    "makesOffer": [
      {
        "@type": "Offer",
        "name": "Cultural Tours",
        "description": "Guided tours to the Nabongo Cultural Centre and Kakamega Rainforest."
      },
      {
        "@type": "Offer",
        "name": "Family Recreation",
        "description": "Access to dedicated children's pools, trampolines, and secure playgrounds."
      }
    ]
  });
};

// ─── DATA: Authentic Moments ────
const unscriptedMoments = [
  {
    id: 'joy',
    title: 'Unscripted Joy',
    description: 'We believe the best memories are the unplanned ones. The echo of genuine laughter across our manicured grounds defines the Guava atmosphere.',
    icon: <Smile className="w-6 h-6" />,
    mainImage: 'pool/guest-seated-on-the-kids-pool-deck-laughing.webp', 
    mainAlt: 'Guest seated on pool deck laughing candidly',
    detailImage: 'pool/close-up-image-of-the-kids-pool.webp',
    detailAlt: 'Detail of the safe kids pool area'
  },
  {
    id: 'flavor',
    title: 'Family, Freshness, & Flavor',
    description: 'Dining here is a celebration of local ingredients and family bonding. Watch our chefs grill in the open gazebos while the little ones enjoy meals tailored just for them.',
    icon: <Utensils className="w-6 h-6" />,
    mainImage: 'food/children-eating-at-the-outdoor-restaurant.webp',
    mainAlt: 'Children enjoying a meal at the outdoor gazebo restaurant',
    detailImage: 'food/chef-roasting-meat-and-skeweres-outdoors-at-night.webp',
    detailAlt: 'Chef grilling skewers at night under the gazebo'
  },
  {
    id: 'energy',
    title: 'Boundless Energy',
    description: 'Let them burn off energy in a safe, expansive environment. From bouncing castles to secure playgrounds, we provide the space for pure, uninterrupted fun.',
    icon: <Zap className="w-6 h-6" />,
    mainImage: 'play-area/children-on-bouncing-castle.webp',
    mainAlt: 'Children playing happily on a bouncing castle',
    detailImage: 'play-area/children-on-trampoline.webp',
    detailAlt: 'Child jumping on a trampoline'
  },
  {
    id: 'heritage',
    title: 'Western Kenya’s Soul',
    description: 'You are perfectly positioned to explore. Visit the Nabongo Cultural Centre, walk the Kakamega Rainforest, or let us bring local artists to the resort for an evening of music.',
    icon: <MapPin className="w-6 h-6" />,
    mainImage: 'hero/karibu-sign.webp',
    mainAlt: 'Traditional Karibu welcome sign at Guava Resort',
    detailImage: 'resort-img/events-ground.webp',
    detailAlt: 'Events ground set up for evening social gathering'
  }
];

const ExperiencePage: React.FC = () => {
  const fadeUp: Variants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 1, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen bg-white overflow-x-hidden selection:bg-[#D4AF37] selection:text-black">
      
      {/* ════════ SEO & GEO Meta Tags ════════ */}
      <Helmet>
        <title>Authentic Butere Experiences | Family Joy & Culture | Guava Resort</title>
        <meta name="description" content="Discover real Western Kenya hospitality. From candid family dining and laughing children at the pool to Wanga Kingdom cultural tours near Nabongo Centre." />
        <meta name="keywords" content="Western Kenya family resort, authentic Butere experience, Nabongo Cultural Centre tours, children friendly hotel Kakamega County, Guava Resort candid moments" />
        <link rel="canonical" href="https://www.guavaresortbutere.com/experience" />

        {/* Open Graph / Social Media */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.guavaresortbutere.com/experience" />
        <meta property="og:title" content="Authentic Butere Experiences | Guava Resort" />
        <meta property="og:description" content="Discover real Western Kenya hospitality. From candid family dining to Wanga Kingdom cultural tours." />
        <meta property="og:image" content="https://www.guavaresortbutere.com/images/pool/guest-floating-kidspool.webp" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Authentic Butere Experiences" />
        <meta name="twitter:description" content="Discover real Western Kenya hospitality and cultural tours at Guava Resort Butere." />
        <meta name="twitter:image" content="https://www.guavaresortbutere.com/images/pool/guest-floating-kidspool.webp" />

        {/* Inject JSON-LD Schema Safely */}
        <script 
          type="application/ld+json" 
          dangerouslySetInnerHTML={{ __html: generateLifestyleSchema() }} 
        />
      </Helmet>

      {/* ════════ HERO SECTION (Human-Centric) ════════ */}
      <section className="relative h-[85vh] flex items-center justify-center bg-stone-900 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <CloudImage 
            path="pool/guest-floating-kidspool.webp" 
            alt="Guest floating happily in the pool at Guava Resort Butere" 
            className="w-full h-full object-cover opacity-70 scale-105" 
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80" />
        </div>

        <div className="relative z-20 w-full max-w-5xl mx-auto px-6 text-center pt-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          >
            <span className="text-[#D4AF37] font-black tracking-[0.5em] uppercase text-xs md:text-sm mb-6 block drop-shadow-md">
              The Guava Atmosphere
            </span>
            <h1 className="text-6xl md:text-8xl font-serif text-white leading-tight drop-shadow-lg">
              Moments <span className="italic text-[#D4AF37]">Made</span> Here.
            </h1>
            <p className="mt-8 text-stone-200 max-w-2xl mx-auto text-lg md:text-xl font-light leading-relaxed">
              We don’t just offer amenities; we cultivate unscripted moments of joy, relaxation, and genuine connection in the heart of Western Kenya.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ════════ LIFESTYLE FLOW SECTION ════════ */}
      <section className="py-24 md:py-32 px-6 md:px-16 lg:px-24 bg-white text-stone-900 z-20">
        <div className="mx-auto max-w-7xl space-y-32">
          {unscriptedMoments.map((moment, index) => {
            const isEven = index % 2 === 0;
            return (
              <motion.article 
                key={moment.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={fadeUp}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-16 items-center`}
              >
                {/* Images Side (Dynamic overlapping layout) */}
                <div className={`lg:col-span-7 relative ${isEven ? 'lg:order-1' : 'lg:order-2'} flex flex-col items-center justify-center`}>
                  
                  {/* Large Main Candid Image */}
                  <figure className="relative w-[90%] md:w-[80%] rounded-2xl overflow-hidden shadow-2xl border-4 border-stone-50 z-10 aspect-[4/5]">
                    <CloudImage path={moment.mainImage} alt={moment.mainAlt} className="w-full h-full object-cover" />
                  </figure>

                  {/* Smaller Overlapping Detail Image (The 'non-generic' touch) */}
                  <motion.figure 
                    className={`absolute bottom-[-10%] ${isEven ? 'left-[-5%] md:left-[5%]' : 'right-[-5%] md:right-[5%]'} w-48 h-48 md:w-64 md:h-64 rounded-xl overflow-hidden shadow-2xl border-8 border-white z-20 aspect-square hidden md:block`}
                    whileInView={{ y: [20, -20], transition: { duration: 1.2 } }}
                    viewport={{ once: true }}
                  >
                    <CloudImage path={moment.detailImage} alt={moment.detailAlt} className="w-full h-full object-cover" />
                  </motion.figure>

                </div>

                {/* Text Side (Editorial approach) */}
                <div className={`lg:col-span-5 flex flex-col ${isEven ? 'lg:order-2' : 'lg:order-1'} justify-center px-4 lg:px-10`}>
                  <div className="flex items-center gap-4 mb-6 text-[#D4AF37]">
                    <div className="w-12 h-12 bg-stone-50 rounded-full flex items-center justify-center border border-stone-100 shadow-sm">
                        {moment.icon}
                    </div>
                  </div>
                  
                  <h2 className="text-4xl md:text-5xl font-serif text-stone-950 mb-6 leading-tight">
                    {moment.title}
                  </h2>
                  <p className="text-lg text-stone-700 leading-relaxed font-light mb-10">
                    {moment.description}
                  </p>
                  
                  <div className="w-12 h-[2px] bg-[#D4AF37] opacity-60"></div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* ════════ CULTURAL CONCIERGE CTA ════════ */}
      <section className="py-24 bg-stone-50 text-center px-6 border-t border-stone-100">
        <div className="max-w-3xl mx-auto">
          <figure className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#D4AF37] mx-auto mb-8 bg-stone-100 flex items-center justify-center">
            {/* Using brand logo as visual hook */}
            <CloudImage path="brand/guava-logo.webp" alt="Guava Resort Logo" className="w-10 h-10 object-contain" />
          </figure>
          <h2 className="text-3xl md:text-4xl font-serif text-stone-950 mb-6">Discover Western Kenya, Seamlessly.</h2>
          <p className="text-stone-600 mb-10 text-lg leading-relaxed max-w-2xl mx-auto font-light">
            Our specialized concierge service doesn't just provide guides; we connect you with the authentic pulse of Butere. Arrange local cultural tours, coordinate family events, or organize nature walks with the team that knows Kakamega best.
          </p>
          <Link to="/contact" className="inline-flex items-center justify-center gap-2 bg-[#D4AF37] text-black px-8 py-4 rounded-xl font-bold uppercase tracking-wider text-sm hover:bg-stone-950 hover:text-white transition-all duration-300 shadow-lg">
            Talk to Our Team
          </Link>
        </div>
      </section>

    </div>
  );
};

export default ExperiencePage;