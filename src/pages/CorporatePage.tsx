import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, CalendarPlus, Users, AlertTriangle } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

interface ConferencePackage {
  _id: string;
  packageType: string;
  pricePerPerson: number;
  description: string;
  features: string[];
  image: string;
  minGuests: number;
  maxCapacity: number;
}

// --- SEO, AEO & GEO DYNAMIC STRUCTURED DATA SCHEMA ---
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
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Conference Packages",
      "itemListElement": packages.map((pkg, index) => ({
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": pkg.packageType,
          "description": pkg.description || pkg.features.join(', '),
          "image": pkg.image
        },
        "priceCurrency": "KES",
        "price": pkg.pricePerPerson,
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
  const [error, setError] = useState<string | null>(null);

  // --- FETCH PACKAGES FROM BACKEND ---
  useEffect(() => {
    const fetchPackages = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const response = await fetch(`${BACKEND_URL}/api/conferences`, {
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': '69420' // Bypass for pinggy/ngrok
          }
        });
        
        if (!response.ok) throw new Error("Unable to retrieve packages from the server.");
        
        const result = await response.json();
        const packagesData = result.data || result; // Safely access payload
        
        if (Array.isArray(packagesData) && packagesData.length > 0) {
          const mappedPackages: ConferencePackage[] = packagesData.map((pkg: any) => {
            // Handle image logic
            const rawUrl = Array.isArray(pkg.file_url) ? pkg.file_url[0] : pkg.file_url;
            const finalImage = (typeof rawUrl === 'string' && rawUrl.trim() !== '')
              ? (rawUrl.startsWith('http') ? rawUrl : `${BACKEND_URL}${rawUrl}`)
              : 'https://placehold.co/800x600/eeeeee/a3a3a3?text=Corporate+Event';

            // Feature mapping
            const featuresList = typeof pkg.features === 'string' 
              ? pkg.features.split(',').map((f: string) => f.trim()).filter(Boolean)
              : Array.isArray(pkg.features) ? pkg.features : [];

            // Capacity Fallbacks (Backend might return 0)
            const rawMaxPax = Number(pkg.max_pax);
            const fallbackMaxPax = rawMaxPax > 0 ? rawMaxPax : 50;

            return {
              _id: String(pkg.id || pkg._id),
              packageType: pkg.package_type || 'Custom Package',
              pricePerPerson: Number(pkg.price_per_person) || 0,
              description: pkg.description || 'Premium conference and event space tailored for your corporate needs.',
              features: featuresList,
              image: finalImage,
              minGuests: Number(pkg.min_pax) || 10,
              maxCapacity: fallbackMaxPax
            };
          });
          
          setPackages(mappedPackages);
        } else {
          setError("There are currently no active corporate packages available.");
        }
      } catch (err: any) {
        console.error("Fetch error:", err);
        setError("We are having trouble connecting to our system. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchPackages();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-24 px-6 md:px-12 lg:px-16 relative">
      
      {/* ════════ DYNAMIC SEO, AEO & OPEN GRAPH META TAGS ════════ */}
      <Helmet>
        <title>Corporate Events & Conferences | Guava Resort Butere</title>
        <meta name="description" content="Host your next executive retreat or corporate event at Guava Resort Butere. Discover premium full-board conference packages and team-building venues in Kakamega County." />
        <meta name="keywords" content="Guava Resort Butere, Corporate events Kenya, Conference venues Kakamega, Team building venues, Executive retreat packages, Boardroom meetings Butere" />
        
        {/* OpenGraph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Guava Resort Butere" />
        <meta property="og:url" content="https://www.guavaresortbutere.com/corporate" />
        <meta property="og:title" content="Corporate Events & Conferences | Guava Resort" />
        <meta property="og:description" content="Discover premium corporate venues and customizable conference packages for your team. From intimate executive boardrooms to full-scale corporate summits." />
        <meta property="og:image" content={packages.length > 0 ? packages[0].image : "https://www.guavaresortbutere.com/images/corporate-hero-og.jpg"} />
        
        {/* Twitter Card Details */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Corporate Events & Conferences | Guava Resort" />
        <meta name="twitter:description" content="Premium corporate venues, executive boardrooms, and team-building spaces." />
        
        {/* Geo-tagging for local SEO */}
        <meta name="geo.region" content="KE" />
        <meta name="geo.placename" content="Butere, Kakamega County" />
        
        <link rel="canonical" href="https://www.guavaresortbutere.com/corporate" />
        
        {packages.length > 0 && (
          <script type="application/ld+json">
            {generateCorporateSchema(packages)}
          </script>
        )}
      </Helmet>
      
      {/* HEADER */}
      <header className="max-w-[1600px] mx-auto mb-10 text-center md:text-left">
        <span className="text-[10px] font-bold tracking-[0.4em] text-[#FFB700] uppercase mb-3 block">Events & Meetings</span>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-gray-900 leading-tight">
          Select Your <span className="font-bold italic">Package</span>
        </h1>
      </header>

      {/* SLEEK CUSTOM PROPOSAL BANNER */}
      <section className="max-w-[1600px] mx-auto mb-12 relative z-10">
        <div className="w-full bg-gradient-to-r from-gray-900 to-gray-800 rounded-[24px] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden group">
          <Sparkles className="absolute -right-6 -top-6 text-white/5 w-32 h-32 rotate-12 transition-transform duration-700 group-hover:rotate-45" />
          
          <div className="flex items-center gap-5 relative z-10 w-full md:w-auto">
            <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center shrink-0 border border-white/10 backdrop-blur-sm">
              <CalendarPlus className="text-[#FFB700]" size={24} />
            </div>
            <div>
              <h3 className="text-white font-bold text-xl mb-1">Looking for a bespoke setup?</h3>
              <p className="text-gray-400 text-sm">We'll craft a custom proposal perfectly tailored to your team's needs.</p>
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/proposal')}
            className="w-full md:w-auto bg-[#FFB700] hover:bg-white text-black px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-widest transition-colors shadow-lg whitespace-nowrap active:scale-95 relative z-10"
          >
            Request Custom Quote
          </button>
        </div>
      </section>

      {/* PREMIUM CARD GRID (Matches RoomsPage.tsx Architecture) */}
      <section className="max-w-[1600px] mx-auto relative z-10 min-h-[40vh]">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
             {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-white rounded-[20px] overflow-hidden border border-gray-200 flex flex-col">
                  <div className="md:hidden w-full h-[400px] bg-gray-200 flex flex-col justify-end p-5 pb-20">
                     <div className="h-6 bg-white/40 rounded w-3/4 mb-3"></div>
                     <div className="h-4 bg-white/40 rounded w-1/2 mb-4"></div>
                  </div>
                  <div className="hidden md:block h-56 w-full bg-gray-200"></div>
                  <div className="hidden md:flex p-5 flex-col flex-grow">
                    <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
                    <div className="mt-auto pt-4 flex gap-4">
                       <div className="flex-1 h-10 bg-gray-100 rounded"></div>
                       <div className="flex-1 h-10 bg-gray-100 rounded"></div>
                    </div>
                  </div>
                </div>
             ))}
          </div>
        ) : error ? (
          <div className="max-w-3xl mx-auto text-center py-20 bg-white rounded-3xl border border-gray-200 shadow-sm mt-8">
            <AlertTriangle className="mx-auto w-12 h-12 text-yellow-500 mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Unavailable</h3>
            <p className="text-gray-500">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence mode='popLayout'>
              {packages.map((pkg) => (
                <motion.div 
                  layout 
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} 
                  key={pkg._id} 
                  className="bg-white rounded-[20px] overflow-hidden border border-gray-200 flex flex-col shadow-sm hover:shadow-md transition-all"
                >
                  
                  {/* ====== MOBILE VIEW ====== */}
                  <div className="md:hidden relative w-full h-[400px] flex flex-col group cursor-pointer" onClick={() => navigate(`/corporate/${pkg._id}`)}>
                    <div className="absolute inset-0">
                      <img src={pkg.image} alt={pkg.packageType} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none z-10" />
                    
                    <div className="absolute top-4 left-4 z-20">
                       <span className="bg-black/70 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">
                         Corporate
                       </span>
                    </div>

                    <div className="absolute bottom-14 left-0 right-0 px-5 pb-4 z-20 text-white">
                      <div className="flex justify-between items-end mb-3">
                        <div className="flex-1 pr-2">
                          <h3 className="text-2xl font-bold leading-tight drop-shadow-md mb-1 truncate">{pkg.packageType}</h3>
                        </div>
                      </div>
                      <div className="flex justify-between items-end">
                        <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-200">
                           <span className="flex items-center gap-1.5 bg-white/20 px-2.5 py-1.5 rounded-lg backdrop-blur-md border border-white/10">
                             <Users size={12}/> {pkg.minGuests} - {pkg.maxCapacity} Pax
                           </span>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-black tracking-tight">KSh {pkg.pricePerPerson.toLocaleString()}</span>
                          <span className="text-[10px] text-gray-300 block uppercase tracking-wider">/ Person</span>
                        </div>
                      </div>
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 h-14 bg-white flex border-t border-gray-100 z-20">
                      <button onClick={(e) => { e.stopPropagation(); navigate(`/corporate/${pkg._id}`); }} className="flex-1 h-full flex justify-center items-center text-sm text-gray-600 font-bold hover:bg-gray-50 border-r border-gray-100 transition-colors">
                        Details
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); navigate(`/corporate/${pkg._id}`); }} className="flex-1 h-full flex justify-center items-center text-sm text-black font-black hover:bg-gray-50 transition-colors">
                        Book Now
                      </button>
                    </div>
                  </div>

                  {/* ====== DESKTOP VIEW ====== */}
                  <div className="hidden md:block relative flex-shrink-0 h-56 w-full group cursor-pointer" onClick={() => navigate(`/corporate/${pkg._id}`)}>
                    <img src={pkg.image} alt={pkg.packageType} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                    
                    <div className="absolute bottom-3 right-3 z-20 bg-white px-3 py-1.5 rounded-md shadow-md text-gray-900 font-bold text-sm flex items-baseline gap-1 border border-gray-100">
                      KSh {pkg.pricePerPerson.toLocaleString()} <span className="text-[10px] text-gray-500 font-normal uppercase">/Person</span>
                    </div>
                    
                    <div className="absolute top-3 left-3 z-20 bg-black/70 backdrop-blur-sm text-white px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest shadow-sm">
                      Corporate
                    </div>
                  </div>

                  <div className="hidden md:flex p-5 flex-col flex-grow relative z-20 bg-white">
                    <h3 className="text-lg font-bold text-gray-900 mb-3 truncate" title={pkg.packageType}>{pkg.packageType}</h3>
                    
                    <div className="inline-flex items-center border border-gray-200 bg-gray-50 rounded text-xs text-gray-600 px-3 py-1 mb-3 w-max font-medium">
                      Capacity: {pkg.minGuests} - {pkg.maxCapacity} Pax
                    </div>
                    
                    {pkg.features.length > 0 && (
                      <div className="text-[11px] text-gray-400 font-medium mb-4 flex items-center gap-2 truncate">
                        {pkg.features.slice(0, 3).join(' • ')} {pkg.features.length > 3 && '...'}
                      </div>
                    )}
                    
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2" title={pkg.description}>
                      {pkg.description}
                    </p>
                    
                    <div className="flex border-t border-gray-100 mt-auto pt-4">
                      <button 
                        onClick={() => navigate(`/corporate/${pkg._id}`)} 
                        className="flex-1 py-2 flex justify-center items-center gap-2 text-sm text-gray-600 font-medium hover:bg-gray-50 transition-colors border-r border-gray-100 rounded-l-md"
                      >
                        Details
                      </button>
                      <button 
                        onClick={() => navigate(`/corporate/${pkg._id}`)} 
                        className="flex-1 py-2 flex justify-center items-center gap-2 text-sm text-black font-bold hover:bg-gray-50 transition-colors rounded-r-md"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                  
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
      
    </div>
  );
};

export default CorporatePage;