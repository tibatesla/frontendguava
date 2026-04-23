import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronLeft, ChevronRight, CheckCircle, Briefcase, ArrowRight, AlertCircle } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

interface ConferencePackage {
  _id: string;
  title: string;
  priceKsh: number;
  features: string[];
  image: string;
  minGuests: number;
}

// --- SEO, AEO & GEO DYNAMIC STRUCTURED DATA SCHEMA ---
// Updated to accept the fetched packages and map them into an OfferCatalog
const generateCorporateSchema = (packages: ConferencePackage[]) => {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Service",
    "serviceType": "Corporate Events, Conferences, and Team Building",
    "provider": {
      "@type": "Hotel",
      "name": "Guava Resort Butere",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Butere",
        "addressRegion": "Kakamega County",
        "addressCountry": "KE"
      }
    },
    "description": "Premium corporate venues, executive boardroom packages, and team-building spaces at Guava Resort Butere.",
    "areaServed": {
      "@type": "Country",
      "name": "Kenya"
    },
    // Dynamically inject fetched packages for AI Answer Engines (AEO)
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Conference Packages",
      "itemListElement": packages.map((pkg, index) => ({
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": pkg.title,
          "description": pkg.features.join(', ') || "Corporate event package",
          "image": pkg.image
        },
        "priceCurrency": "KES",
        "price": pkg.priceKsh,
        "position": index + 1
      }))
    }
  });
};

const CorporatePage: React.FC = () => {
  const navigate = useNavigate();

  // --- STATE ---
  const [packages, setPackages] = useState<ConferencePackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // --- SEARCH BAR STATE ---
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [guests, setGuests] = useState<number>(10);
  const [viewDate, setViewDate] = useState(new Date());
  const [activeMenu, setActiveMenu] = useState<'dates' | 'guests' | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // --- FETCH PACKAGES ---
  useEffect(() => {
    const fetchPackages = async () => {
      setIsLoading(true);
      setFetchError(null);
      try {
        const response = await fetch(`${BACKEND_URL}/api/conferences`);
        if (!response.ok) {
          throw new Error("Unable to retrieve packages at this time.");
        }
        const result = await response.json();
        
        if (result.success && result.data && result.data.length > 0) {
          const mappedPackages: ConferencePackage[] = result.data.map((pkg: any) => {
            // Safely handle file_url whether it is an array, a string, or null to prevent frontend crashes
            const rawUrl = Array.isArray(pkg.file_url) ? pkg.file_url[0] : pkg.file_url;
            
            const finalImage = (typeof rawUrl === 'string' && rawUrl.trim() !== '')
              ? (rawUrl.startsWith('http') ? rawUrl : `${BACKEND_URL}${rawUrl}`)
              : 'https://placehold.co/800x600/eeeeee/a3a3a3?text=Corporate+Event';

            return {
              _id: String(pkg.id),
              title: pkg.title,
              priceKsh: Number(pkg.price_ksh) || 0,
              features: typeof pkg.features === 'string' ? pkg.features.split(',').map((f: string) => f.trim()) : [],
              image: finalImage,
              minGuests: 10 
            };
          });
          
          setPackages(mappedPackages);
        } else {
          setFetchError("There are currently no active corporate packages. Please check back later or submit a custom request below.");
        }
      } catch (err: unknown) {
        setPackages([]);
        setFetchError("We are having trouble connecting to our booking system. Please try again later or contact our events team directly.");
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchPackages();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  // --- HANDLERS ---
  const handleDateClick = (date: Date) => {
    const today = new Date(); 
    today.setHours(0, 0, 0, 0);
    if (date >= today) {
      setSelectedDate(date);
      setActiveMenu('guests'); 
    }
  };

  const handleSearch = () => {
    setActiveMenu(null);
  };

  // --- RENDER HELPERS ---
  const formatDate = (date: Date | null) => date ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : null;

  const renderMonth = (year: number, month: number) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const monthName = new Date(year, month, 1).toLocaleString('default', { month: 'long', year: 'numeric' });
    const today = new Date(); today.setHours(0, 0, 0, 0);

    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} className="p-2"></div>);

    for (let i = 1; i <= daysInMonth; i++) {
      const currentDate = new Date(year, month, i);
      const isPast = currentDate < today;
      const isSelected = selectedDate && currentDate.getTime() === selectedDate.getTime();

      let bgClass = "bg-transparent";
      let textClass = isPast ? "text-gray-300 cursor-not-allowed line-through" : "text-gray-900 cursor-pointer hover:border-black";

      if (isSelected) { 
        bgClass = "bg-black"; 
        textClass = "text-white font-bold border-black"; 
      }

      days.push(
        <button key={i} type="button" disabled={isPast} onClick={() => handleDateClick(currentDate)} className={`w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-full text-sm border border-transparent transition-all ${bgClass} ${textClass}`}>
          {i}
        </button>
      );
    }

    return (
      <div className="flex-1 min-w-[260px]">
        <h4 className="text-center font-bold text-gray-900 mb-4">{monthName}</h4>
        <div className="grid grid-cols-7 gap-1 text-center mb-2">{['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <div key={d} className="text-xs text-gray-500 font-bold w-8 md:w-10">{d}</div>)}</div>
        <div className="grid grid-cols-7 gap-y-1 gap-x-1 justify-items-center">{days}</div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-24 relative">
      
      {/* ════════ DYNAMIC SEO, AEO & OPEN GRAPH META TAGS ════════ */}
      <Helmet>
        <title>Corporate Events, Conferences & Team Building | Guava Resort</title>
        <meta name="description" content="Host your next executive retreat or corporate event at Guava Resort Butere. Discover premium full-board conference packages and team-building venues in Kakamega County." />
        <meta name="keywords" content="Guava Resort Butere, Corporate events Kenya, Conference venues Kakamega, Team building venues, Executive retreat packages, Boardroom meetings Butere" />
        
        {/* OpenGraph / Facebook - Enhanced for dynamic sharing */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Guava Resort Butere" />
        <meta property="og:url" content="https://www.guavaresortbutere.com/corporate" />
        <meta property="og:title" content="Corporate Events & Conferences | Guava Resort" />
        <meta property="og:description" content="Discover premium corporate venues and customizable conference packages for your team. From intimate executive boardrooms to full-scale corporate summits." />
        {/* Use the first fetched package image as the dynamic OG image if available, fallback to default */}
        <meta property="og:image" content={packages.length > 0 ? packages[0].image : "https://www.guavaresortbutere.com/images/corporate-hero-og.jpg"} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Guava Resort Corporate Event Setup" />
        
        {/* Twitter Card Details */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://www.guavaresortbutere.com/corporate" />
        <meta name="twitter:title" content="Corporate Events & Conferences | Guava Resort" />
        <meta name="twitter:description" content="Premium corporate venues, executive boardrooms, and team-building spaces." />
        <meta name="twitter:image" content={packages.length > 0 ? packages[0].image : "https://www.guavaresortbutere.com/images/corporate-hero-og.jpg"} />
        
        {/* Geo-tagging for local SEO */}
        <meta name="geo.region" content="KE" />
        <meta name="geo.placename" content="Butere, Kakamega County" />
        
        <link rel="canonical" href="https://www.guavaresortbutere.com/corporate" />
        
        {/* Inject dynamic JSON-LD containing the fetched packages */}
        {packages.length > 0 && (
          <script type="application/ld+json">
            {generateCorporateSchema(packages)}
          </script>
        )}
      </Helmet>
      
      {/* HEADER */}
      <header className="max-w-[1600px] mx-auto mb-8 px-6 md:px-12 lg:px-16 text-center md:text-left">
        <span className="text-[10px] font-bold tracking-[0.4em] text-[#FFB700] uppercase mb-3 block">Events & Meetings</span>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-gray-900 leading-tight">
          Select Your <span className="font-bold italic">Package</span>
        </h1>
      </header>

      {/* INLINE SEARCH BAR */}
      <section className="max-w-[1000px] mx-auto mb-16 relative z-40 px-6 md:px-12" ref={searchRef} aria-label="Search for conference dates">
        <div className="w-full bg-white md:rounded-full rounded-3xl shadow-lg hover:shadow-xl transition-shadow border border-gray-200 flex flex-col md:flex-row items-stretch md:items-center p-2 md:p-1.5 relative">
          
          <div className="flex-1 relative h-full">
            <button 
              type="button" 
              onClick={() => setActiveMenu(activeMenu === 'dates' ? null : 'dates')}
              className={`w-full h-full flex flex-col items-start px-6 md:px-8 py-3 md:py-3.5 md:rounded-full rounded-2xl transition-colors ${activeMenu === 'dates' ? 'bg-gray-100 shadow-inner' : 'hover:bg-gray-50'}`}
              aria-expanded={activeMenu === 'dates'}
            >
              <span className="text-[11px] font-bold uppercase tracking-widest text-gray-900 mb-1">Event Date</span>
              <span className={`text-sm md:text-base font-medium ${selectedDate ? 'text-gray-900' : 'text-gray-400'}`}>
                {selectedDate ? formatDate(selectedDate) : 'Pick a date'}
              </span>
            </button>
          </div>

          <div className="hidden md:block w-[1px] h-10 bg-gray-200 shrink-0" aria-hidden="true"></div>

          <div className="flex-[1.2] relative flex flex-col md:flex-row items-stretch md:items-center justify-between border-t md:border-t-0 border-gray-100 h-full">
            <button 
              type="button" 
              onClick={() => setActiveMenu(activeMenu === 'guests' ? null : 'guests')}
              className={`flex-1 h-full flex flex-col items-start px-6 md:px-8 py-3 md:py-3.5 md:rounded-full rounded-2xl transition-colors ${activeMenu === 'guests' ? 'bg-gray-100 shadow-inner' : 'hover:bg-gray-50'}`}
              aria-expanded={activeMenu === 'guests'}
            >
              <span className="text-[11px] font-bold uppercase tracking-widest text-gray-900 mb-1">Attendees</span>
              <span className="text-sm md:text-base font-medium text-gray-900">
                {guests} Pax
              </span>
            </button>

            <div className="p-2 shrink-0 md:pr-1 z-10">
              <button 
                onClick={handleSearch}
                className="w-full md:w-auto bg-black hover:bg-[#FFB700] hover:text-black text-white h-12 md:h-14 px-8 md:rounded-full rounded-xl text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 shadow-md"
              >
                <Search size={16} />
                <span className="hidden lg:inline">Update</span>
              </button>
            </div>
          </div>

          {/* DATES DROPDOWN */}
          <AnimatePresence>
            {activeMenu === 'dates' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-[calc(100%+12px)] left-0 w-full md:w-auto md:min-w-[700px] bg-white rounded-[32px] p-6 md:p-8 shadow-2xl border border-gray-100 z-50">
                <div className="flex justify-between items-center mb-4 absolute w-full left-0 px-8 top-8">
                  <button type="button" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 z-10" aria-label="Previous Month"><ChevronLeft size={20}/></button>
                  <button type="button" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 z-10" aria-label="Next Month"><ChevronRight size={20}/></button>
                </div>
                <div className="flex flex-col md:flex-row gap-8 justify-between relative pt-8 md:pt-2">
                  {renderMonth(viewDate.getFullYear(), viewDate.getMonth())}
                  <div className="hidden md:block">{renderMonth(viewDate.getFullYear(), viewDate.getMonth() + 1)}</div>
                </div>
              </motion.div>
            )}

            {/* GUESTS DROPDOWN */}
            {activeMenu === 'guests' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-[calc(100%+12px)] right-0 w-full md:w-[350px] bg-white rounded-[32px] p-8 shadow-2xl border border-gray-100 z-50">
                <div className="flex items-center justify-between py-4">
                  <div>
                    <h4 className="text-gray-900 font-bold text-lg">Total Attendees</h4>
                    <p className="text-xs text-gray-500">Estimated count</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <button type="button" onClick={() => setGuests(Math.max(5, guests - 5))} className="w-10 h-10 rounded-full border border-gray-300 text-gray-600 flex items-center justify-center hover:border-gray-900 hover:text-black transition-colors" aria-label="Decrease attendees">-</button>
                    <span className="text-gray-900 w-6 text-center font-bold text-lg" aria-live="polite">{guests}</span>
                    <button type="button" onClick={() => setGuests(guests + 5)} className="w-10 h-10 rounded-full border border-gray-300 text-gray-600 flex items-center justify-center hover:border-gray-900 hover:text-black transition-colors" aria-label="Increase attendees">+</button>
                  </div>
                </div>
                <div className="mt-6 pt-6 border-t border-gray-200 flex justify-end">
                  <button onClick={handleSearch} className="bg-black text-white px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors">Done</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* PACKAGE GRID OR ERROR STATE */}
      <section className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-16 mb-24 min-h-[40vh]" aria-label="Available Conference Packages">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
             {[1, 2, 3, 4].map(i => <div key={i} className="h-96 bg-gray-200 rounded-[20px]"></div>)}
          </div>
        ) : fetchError ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center text-center p-12 bg-white rounded-[2rem] border border-gray-100 shadow-sm"
          >
            <AlertCircle size={48} className="text-gray-300 mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Packages Unavailable</h3>
            <p className="text-gray-500 max-w-md">{fetchError}</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {packages.map((pkg) => (
              <article key={pkg._id} className="bg-white rounded-[20px] overflow-hidden border border-gray-200 flex flex-col shadow-sm hover:shadow-xl transition-all duration-300 group">
                
                <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                  <img src={pkg.image} alt={`${pkg.title} venue setup`} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <span className="bg-white/20 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest mb-2 block w-fit border border-white/20">
                      Min {pkg.minGuests} Pax
                    </span>
                    <h2 className="text-2xl font-bold">{pkg.title}</h2>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-grow">
                  <div className="mb-6 pb-6 border-b border-gray-100">
                    <span className="text-3xl font-black text-gray-900">Ksh {pkg.priceKsh.toLocaleString()}</span>
                    <span className="text-xs text-gray-500 uppercase font-bold ml-1">/ Person</span>
                  </div>
                  
                  <ul className="space-y-3 mb-8 flex-grow" aria-label="Package Features">
                    {pkg.features?.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                        <CheckCircle size={16} className="text-[#FFB700] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button 
                    onClick={() => navigate(`/corporate/${pkg._id}`, { state: { guests, eventDate: selectedDate?.toISOString() } })}
                    className="w-full py-4 bg-gray-50 hover:bg-black text-gray-900 hover:text-white border border-gray-200 hover:border-black rounded-xl text-sm font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 group/btn"
                    aria-label={`View details for ${pkg.title}`}
                  >
                    View Details
                    <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* CUSTOM PROPOSAL SECTION */}
      <section className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-16" aria-label="Custom Event Proposal">
        <div className="bg-gray-900 text-white rounded-[2rem] p-12 md:p-20 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#FFB700] opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" aria-hidden="true"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#FFB700] opacity-10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" aria-hidden="true"></div>
          
          <Briefcase size={48} className="mx-auto text-[#FFB700] mb-6 relative z-10" aria-hidden="true" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4 relative z-10">Need a Custom Setup?</h2>
          <p className="text-gray-400 mb-10 max-w-xl mx-auto relative z-10 text-lg">
            Don't see a package that fits? Whether it's a multi-day summit, an outdoor team-building event, or unique catering requirements, our team can craft a bespoke proposal for you.
          </p>
          <button 
            onClick={() => navigate('/proposal')} 
            className="bg-[#FFB700] text-black px-8 py-4 rounded-full text-sm font-bold uppercase tracking-widest hover:bg-white transition-colors relative z-10 shadow-lg active:scale-95"
          >
            Submit Custom Request
          </button>
        </div>
      </section>

    </div>
  );
};

export default CorporatePage;