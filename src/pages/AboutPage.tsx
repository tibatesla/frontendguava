import React, { useState, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, useScroll, useTransform, type Variants, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';

// ─── BULLETPROOF IMAGE COMPONENT ────
const CloudImage = ({ path, alt, className }: { path: string, alt: string, className?: string }) => {
  const [hasError, setHasError] = useState(false);
  const IMAGEKIT_URL = import.meta.env.VITE_IMAGEKIT_URL;
  const fallbackSrc = `/images/${path}`;
  
  const shouldUseCDN = Boolean(IMAGEKIT_URL) && !hasError;
  const primarySrc = shouldUseCDN ? `${IMAGEKIT_URL}/images/${path}?tr=w-800,q-80` : fallbackSrc;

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

// ─── DATA STRUCTURES ────
const values = [
  {
    title: 'Rooted in Nature',
    desc: 'Every corner draws from the lush landscape of Butere to create a space that breathes, offering our guests a true sanctuary away from the urban rush.',
    path: 'hero/wide-grass-shot.webp',
  },
  {
    title: 'Uncompromising Standard',
    desc: 'Excellence is not a standard — it is our absolute minimum. From our wired LAN connections to premium bedding, we cater to the modern professional.',
    path: 'accomodation/single-bed-with-white-sheets.webp',
  },
  {
    title: 'Community Warmth',
    desc: 'Our hospitality is an expression of who we are. We celebrate local heritage and provide an authentic, warm Kenyan welcome to every guest.',
    path: 'hero/karibu-sign.webp',
  },
  {
    title: 'Intimate Luxury',
    desc: 'With only five exclusive suites, our attention remains entirely devoted to your personal comfort, ensuring a private and tailored experience.',
    path: 'accomodation/mordern-room.webp',
  },
];

const faqs = [
  {
    question: "What are your check-in and check-out times?",
    answer: "Check-in begins at 2:00 PM, and check-out is before 12:00 PM to allow our team to thoroughly prepare our boutique suites for incoming guests."
  },
  {
    question: "Is Guava Resort suitable for families?",
    answer: "Absolutely. While we cater heavily to professionals, we feature a dedicated children's pool, secure gardens, and a welcoming environment perfect for weekend family leisure."
  },
  {
    question: "Do you have reliable internet for remote work?",
    answer: "Yes. In addition to complimentary high-speed Wi-Fi, our suites uniquely feature dedicated Wired LAN connections to ensure flawless video conferencing and data transfers."
  },
  {
    question: "What is the Manager's Reception?",
    answer: "It is our signature complimentary nightly gathering. We invite our guests to join us in the evening for networking, drinks, and a chance to build community within the resort."
  }
];

// ─── HELPER COMPONENTS ────
const FAQItem = ({ faq, isOpen, onClick }: { faq: any, isOpen: boolean, onClick: () => void }) => {
  return (
    <div className="border-b border-stone-200 py-4">
      <button 
        onClick={onClick}
        className="w-full flex justify-between items-center text-left focus:outline-none"
      >
        <span className="text-lg font-serif text-stone-900 hover:text-[#D4AF37] transition-colors">{faq.question}</span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>
          <ChevronDown className={`w-5 h-5 ${isOpen ? 'text-[#D4AF37]' : 'text-stone-400'}`} />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="pt-4 text-stone-600 leading-relaxed">
              {faq.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AboutPage: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const yParallaxHero = useTransform(scrollYProgress, [0, 1], [0, -100]);
  
  const valuesRef = useRef(null);
  const { scrollYProgress: valuesScroll } = useScroll({ target: valuesRef, offset: ["start end", "end start"] });
  const yParallaxEven = useTransform(valuesScroll, [0, 1], [30, -30]);
  const yParallaxOdd = useTransform(valuesScroll, [0, 1], [60, -60]);

  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const fadeUp: Variants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  // --- AEO & GEO Structured Data (JSON-LD) ---
  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "name": "About Guava Resort Butere",
    "description": "Discover the story of Guava Resort Butere, a micro-resort offering refined corporate and boutique accommodation in Kakamega County.",
    "publisher": {
      "@type": "Organization",
      "name": "Guava Resort"
    }
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <div className="min-h-screen bg-stone-50 overflow-x-hidden selection:bg-[#D4AF37] selection:text-black">
      
      <Helmet>
        {/* Core SEO */}
        <title>Our Story & FAQs | Guava Resort Butere</title>
        <meta name="description" content="Discover the story of Guava Resort Butere. A micro-resort model offering a refined bridge between rural tranquility and modern corporate demands in Western Kenya." />
        <meta name="keywords" content="About Guava Resort, Butere accommodation, Marama Central hotel, boutique resort history Kenya, resort FAQs" />
        <link rel="canonical" href="https://www.guavaresort.com/about" />

        {/* Open Graph / Social Media */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.guavaresort.com/about" />
        <meta property="og:title" content="Our Story | Guava Resort Butere" />
        <meta property="og:description" content="A refined bridge between rural tranquility and modern corporate demands in Marama Central. Read our story and FAQs." />
        <meta property="og:image" content="https://www.guavaresort.com/images/resort-img/wide-shot-trees-rooms.webp" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Our Story | Guava Resort" />
        <meta name="twitter:description" content="Discover the micro-resort model elevating hospitality in Western Kenya." />
        <meta name="twitter:image" content="https://www.guavaresort.com/images/resort-img/wide-shot-trees-rooms.webp" />

        {/* Inject AEO/GEO JSON-LD Schemas safely */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      </Helmet>

      {/* ══════════════════════ HERO SECTION ══════════════════════ */}
      <section className="relative min-h-screen flex items-center justify-center bg-black overflow-hidden">
        
        <motion.div style={{ y: yParallaxHero }} className="absolute inset-0 z-0 grid grid-cols-2 md:grid-cols-4 grid-rows-2 gap-2 p-2">
          <CloudImage path="accomodation/bed-near-window.webp" alt="Resort" className="w-full h-full object-cover rounded-xl" />
          <CloudImage path="confrence-room/conference-room-overview.webp" alt="Room" className="w-full h-full object-cover rounded-xl" />
          <CloudImage path="pool/guest-floating-kidspool.webp" alt="Pool" className="w-full h-full object-cover rounded-xl md:row-span-2" />
          <CloudImage path="food/three-guests-enjoying-a-meal-in-the-outdoor-restaurant.webp" alt="Dining" className="w-full h-full object-cover rounded-xl" />
          <CloudImage path="guava-bar/guava-bar.webp" alt="Lounge" className="w-full h-full object-cover rounded-xl col-span-2 md:col-span-1" />
          <CloudImage path="resort-img/events-ground.webp" alt="Exterior" className="w-full h-full object-cover rounded-xl hidden md:block" />
          <CloudImage path="rooms/full-room-extrior.webp" alt="Architecture" className="w-full h-full object-cover rounded-xl hidden md:block" />
        </motion.div>

        <div className="relative z-20 w-full max-w-5xl mx-auto px-6 text-center pt-20 mb-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <span className="text-[#D4AF37] font-black tracking-[0.5em] uppercase text-xs md:text-sm mb-6 block drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">
              The Guava Story
            </span>
            <h1 className="text-6xl md:text-8xl lg:text-9xl font-serif text-white leading-none drop-shadow-[0_8px_12px_rgba(0,0,0,0.9)]">
              Born From <br />
              <span className="italic text-[#D4AF37] drop-shadow-[0_8px_12px_rgba(0,0,0,0.9)]">Butere.</span>
            </h1>
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-[0] z-30 transform translate-y-[1px]">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="relative block w-full h-[60px] md:h-[120px]">
            <path d="M0,120 L1200,120 L1200,0 C800,120 400,120 0,0 Z" fill="#ffffff"></path>
          </svg>
        </div>
      </section>

      {/* ══════════════════════ SECTION 1: DISCOVER BUTERE ══════════════════════ */}
      <section className="relative w-full bg-white py-32 px-6 md:px-16 lg:px-24 overflow-hidden text-stone-900 z-20">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={containerVariants}
            className="flex flex-col justify-center"
          >
            <motion.span variants={fadeUp} className="mb-4 text-sm md:text-base font-bold tracking-[0.3em] text-[#D4AF37] uppercase">
              The Micro-Resort Model
            </motion.span>
            
            <motion.h2 variants={fadeUp} className="mb-8 text-4xl md:text-5xl lg:text-6xl font-serif text-stone-900 leading-tight">
              A refined bridge between <span className="italic text-[#D4AF37]">rural tranquility</span> and modern demands.
            </motion.h2>

            <motion.div variants={fadeUp} className="mb-10">
              <p className="text-base md:text-lg leading-relaxed text-stone-600">
                Situated in the prestigious Marama Central area, Guava Resort Butere represents a structural transformation in Western Kenya’s hospitality. As a premier 3.0-star boutique destination, we provide standardized, reliable accommodation tailored for the Kenyan middle class, government officials, and international development professionals. 
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-10 lg:mb-0">
              <motion.div variants={fadeUp}>
                <h4 className="mb-3 text-sm md:text-base font-bold uppercase tracking-wider text-stone-900 border-l-2 border-[#D4AF37] pl-4">A Cultural Anchor</h4>
                <p className="text-sm md:text-base leading-relaxed text-stone-500 pl-4">
                  Located just 580 meters from St. Luke's ACK Church and a short drive from the historic Nabongo Cultural Centre, we sit at the intersection of the region's religious and social calendar.
                </p>
              </motion.div>
              <motion.div variants={fadeUp}>
                <h4 className="mb-3 text-sm md:text-base font-bold uppercase tracking-wider text-stone-900 border-l-2 border-[#D4AF37] pl-4">Boutique Scale</h4>
                <p className="text-sm md:text-base leading-relaxed text-stone-500 pl-4">
                  Maintaining a low-density inventory of just 5 rooms allows us to prioritize absolute privacy and unparalleled staff-to-guest dedication.
                </p>
              </motion.div>
            </div>
          </motion.div>

          <div className="relative h-[500px] md:h-[600px] w-full mt-10 lg:mt-0 flex justify-center items-center">
            <motion.div 
              initial={{ opacity: 0, x: -50, rotate: -3 }}
              whileInView={{ opacity: 1, x: 0, rotate: -1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="absolute left-0 top-0 md:left-4 md:top-4 w-64 h-80 md:w-80 md:h-[400px] rounded-2xl overflow-hidden shadow-xl z-10 bg-stone-100"
            >
              <CloudImage path="resort-img/wide-shot-trees-rooms.webp" alt="Resort Grounds" className="w-full h-full object-cover" />
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 50, y: 50 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
              className="absolute right-0 bottom-0 md:right-4 md:bottom-4 w-72 h-96 md:w-[350px] md:h-[480px] rounded-2xl overflow-hidden shadow-2xl border-8 border-white z-20 bg-stone-100"
            >
              <CloudImage path="accomodation/transversal-image-of-room.webp" alt="Modern Room" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-6 md:p-8">
                  <span className="text-white font-serif text-2xl md:text-3xl">Boutique Suites</span>
                  <Link to="/rooms" className="mt-4 flex items-center gap-3 text-sm md:text-base text-white uppercase tracking-widest font-medium w-fit hover:text-[#D4AF37] transition-colors">
                      <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                          <ArrowRight className="w-5 h-5" />
                      </div>
                      Explore
                  </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══════════════════════ SECTION 2: THE SOCIAL HUB ══════════════════════ */}
      <section className="relative w-full bg-stone-100 py-32 px-6 md:px-16 lg:px-24 overflow-hidden text-stone-900 z-20">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          
          <div className="relative h-[500px] md:h-[600px] w-full mt-10 lg:mt-0 flex justify-center items-center order-2 lg:order-1">
            <motion.div 
              initial={{ opacity: 0, x: 50, rotate: 3 }}
              whileInView={{ opacity: 1, x: 0, rotate: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="absolute right-0 top-0 md:right-4 md:top-4 w-64 h-80 md:w-80 md:h-[400px] rounded-2xl overflow-hidden shadow-xl z-10 bg-white"
            >
              <CloudImage path="food/breakfast-platter.webp" alt="Dining Experience" className="w-full h-full object-cover" />
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: -50, y: 50 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
              className="absolute left-0 bottom-0 md:left-4 md:bottom-4 w-72 h-96 md:w-[350px] md:h-[480px] rounded-2xl overflow-hidden shadow-2xl border-8 border-stone-100 z-20 bg-white"
            >
              <CloudImage path="guava-bar/bartender-making-drink.webp" alt="Coffee Culture" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-6 md:p-8">
                  <span className="text-white font-serif text-2xl md:text-3xl">Guava Tree Cafe</span>
              </div>
            </motion.div>
          </div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={containerVariants}
            className="flex flex-col justify-center order-1 lg:order-2"
          >
            <motion.span variants={fadeUp} className="mb-4 text-sm md:text-base font-bold tracking-[0.3em] text-[#D4AF37] uppercase">
              Culinary & Community
            </motion.span>
            
            <motion.h2 variants={fadeUp} className="mb-8 text-4xl md:text-5xl lg:text-6xl font-serif text-stone-900 leading-tight">
              A vibrant <span className="italic text-[#D4AF37]">social economy</span> in the heart of town.
            </motion.h2>

            <motion.div variants={fadeUp} className="mb-10">
              <p className="text-base md:text-lg leading-relaxed text-stone-600">
                Beyond exquisite lodging, Guava functions as a multi-layered social hub. Whether you are enjoying our complimentary English Breakfast, conducting informal meetings at our coffee shop, or unwinding at the lounge, every space is designed to foster connection.
              </p>
            </motion.div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200 border-t-4 border-t-[#D4AF37]">
              <h4 className="mb-3 text-lg font-serif text-stone-900">The Nightly Manager's Reception</h4>
              <p className="text-stone-600 leading-relaxed mb-4">
                A hallmark of our hospitality, this complimentary evening gathering fosters community among our guests, providing a relaxed environment for networking, conversation, and building long-term relationships over drinks.
              </p>
              <Link to="/dining" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-[#D4AF37] hover:text-black transition-colors">
                Explore Dining <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ CORE VALUES ══════════════════════ */}
      <section className="py-32 bg-white overflow-hidden" ref={valuesRef}>
        <div className="max-w-7xl mx-auto px-6 md:px-16 lg:px-24">
          <div className="mb-20 text-center">
            <h2 className="text-4xl md:text-5xl font-serif text-stone-900 mb-4">
              What We <span className="text-[#D4AF37] italic">Stand For.</span>
            </h2>
            <div className="w-16 h-[2px] bg-[#D4AF37] mx-auto"></div>
            <p className="mt-6 text-stone-500 max-w-2xl mx-auto">
              Hover to discover the pillars of our hospitality.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => {
              const isEven = i % 2 === 0;
              const yValue = isEven ? yParallaxEven : yParallaxOdd;

              return (
                <motion.div
                  key={i}
                  style={{ y: yValue }}
                  className="w-full h-[320px] [perspective:1000px] group cursor-pointer"
                >
                  <div className="relative w-full h-full transition-transform duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] shadow-lg rounded-2xl">
                    
                    <div className="absolute inset-0 [backface-visibility:hidden] rounded-2xl overflow-hidden bg-stone-900 border border-stone-200">
                      <CloudImage path={v.path} alt={v.title} className="w-full h-full object-cover opacity-70 group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex items-end justify-center p-6 text-center">
                        <h3 className="text-xl font-serif text-white tracking-wide">{v.title}</h3>
                      </div>
                    </div>

                    <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-2xl bg-stone-900 text-white p-6 flex flex-col items-center justify-center text-center border-t-4 border-[#D4AF37] shadow-xl">
                      <h3 className="text-xl font-serif text-[#D4AF37] mb-4">{v.title}</h3>
                      <p className="text-stone-300 text-sm leading-relaxed">
                        {v.desc}
                      </p>
                    </div>

                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════ FAQs ══════════════════════ */}
      <section className="py-32 px-6 bg-stone-50 border-t border-stone-200">
        <div className="max-w-4xl mx-auto">
          
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif text-stone-900 mb-4">Frequently Asked Questions</h2>
            <p className="text-stone-500">Everything you need to know before your arrival.</p>
          </div>
          
          <div className="bg-white rounded-2xl p-8 md:p-12 border border-stone-100 shadow-sm">
            {faqs.map((faq, index) => (
              <FAQItem 
                key={index} 
                faq={faq} 
                isOpen={openFaqIndex === index} 
                onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)} 
              />
            ))}
          </div>

        </div>
      </section>

    </div>
  );
};

export default AboutPage;