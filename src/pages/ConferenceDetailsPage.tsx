import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { parseISO, isValid, format, startOfDay, addDays, isBefore, isAfter, isSameDay, eachDayOfInterval } from 'date-fns';
import { 
  ArrowLeft, CheckCircle, AlertTriangle, Share, X, 
  ChevronLeft, ChevronRight, ChevronDown, Search,
  MapPin, LayoutGrid
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

// --- Interfaces ---
interface ConferencePackage {
  _id: string;
  packageType: string;
  pricePerPerson: number;
  description: string;
  features: string[];
  gallery: { url: string; category: string }[];
  minGuests: number;
  maxCapacity: number;
}
interface CountryData { name: string; code: string; flag: string; }

const generatePackageSchema = (pkg: ConferencePackage) => {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Service",
    "serviceType": "Corporate Conference Package",
    "name": pkg.packageType,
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
    "description": pkg.description,
    "image": pkg.gallery.map(img => img.url),
    "offers": {
      "@type": "Offer",
      "priceCurrency": "KES",
      "price": pkg.pricePerPerson,
      "availability": "https://schema.org/InStock",
      "url": typeof window !== 'undefined' ? window.location.href : '',
      "eligibleQuantity": {
        "@type": "QuantitativeValue",
        "minValue": pkg.minGuests,
        "maxValue": pkg.maxCapacity
      }
    }
  }).replace(/</g, '\\u003c');
};

const PackageSkeleton: React.FC = () => (
  <div className="pt-32 pb-24 px-6 md:px-16 lg:px-40 max-w-[1600px] mx-auto animate-pulse">
    <div className="w-48 h-4 bg-gray-200 rounded mb-6"></div>
    <div className="w-3/4 md:w-1/2 h-10 bg-gray-200 rounded mb-4"></div>
    <div className="w-1/3 h-4 bg-gray-200 rounded mb-8"></div>
    <div className="h-[60vh] bg-gray-200 rounded-2xl mb-12"></div>
    <div className="flex flex-col lg:flex-row gap-12">
      <div className="w-full lg:w-[65%] space-y-8">
        <div className="h-8 bg-gray-200 rounded w-1/3"></div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        </div>
      </div>
      <div className="hidden lg:block w-[35%]"><div className="h-96 bg-gray-200 rounded-2xl"></div></div>
    </div>
  </div>
);

const ConferenceDetailsPage: React.FC = () => {
  const { packageId } = useParams<{ packageId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const initialState = location.state as any;
  
  const [pkg, setPkg] = useState<ConferencePackage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [unavailableDates, setUnavailableDates] = useState<Date[]>([]);

  const [showGallery, setShowGallery] = useState(false);
  const [isMobileFormOpen, setIsMobileFormOpen] = useState(false);
  const [mobileImgIndex, setMobileImgIndex] = useState(0);

  const initialDate = initialState?.eventDate && isValid(parseISO(initialState.eventDate)) 
    ? startOfDay(parseISO(initialState.eventDate)) 
    : null;
  
  const [startDate, setStartDate] = useState<Date | null>(initialDate);
  const [endDate, setEndDate] = useState<Date | null>(initialDate);
  const [viewDate, setViewDate] = useState<Date>(startDate || startOfDay(new Date()));
  
  const [guests, setGuests] = useState<number | string>(''); 
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const [countries, setCountries] = useState<CountryData[]>([]);
  const [countryCode, setCountryCode] = useState<string>('+254');
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState<boolean>(false);
  const [countrySearch, setCountrySearch] = useState<string>('');

  const calendarRef = useRef<HTMLDivElement>(null);
  const countryDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await fetch('https://restcountries.com/v3.1/all?fields=name,idd,flag');
        if (!res.ok) throw new Error("Failed to fetch countries");
        const data = await res.json();
        const formattedData: CountryData[] = data
          .filter((c: any) => c?.idd?.root)
          .map((c: any) => ({ name: c.name.common, code: `${c.idd.root}${c.idd.suffixes?.[0] || ''}`, flag: c.flag }))
          .sort((a: CountryData, b: CountryData) => a.name.localeCompare(b.name));
        const uniqueCountries = formattedData.filter((v, i, a) => a.findIndex(t => (t.code === v.code && t.name === v.name)) === i);
        setCountries(uniqueCountries);
      } catch (error) {
        setCountries([{ name: 'Kenya', code: '+254', flag: '🇰🇪' }]);
      }
    };
    fetchCountries();
  }, []);

  const filteredCountries = useMemo(() => countries.filter(country => 
    country.name.toLowerCase().includes(countrySearch.toLowerCase()) || country.code.includes(countrySearch)
  ), [countries, countrySearch]);

  const selectedCountry = useMemo(() => countries.find(c => c.code === countryCode) || { name: 'Kenya', code: '+254', flag: '🇰🇪' }, [countries, countryCode]);

  useEffect(() => {
    const fetchPackageDetailsAndDates = async () => {
      if (!packageId) return;
      setIsLoading(true);
      setError(null);
      
      try {
        // Fetch package details
        const res = await fetch(`${BACKEND_URL}/api/conferences/${packageId}`);
        if (!res.ok) throw new Error("Unable to retrieve package details.");
        
        const responseData = await res.json();
        const packageData = responseData.data || responseData;
        
        if (!packageData || !packageData.id) throw new Error("This package is no longer available.");

        let rawImages: string[] = [];
        if (Array.isArray(packageData.images)) rawImages = packageData.images;
        else if (Array.isArray(packageData.file_urls)) rawImages = packageData.file_urls;
        else if (Array.isArray(packageData.file_url)) rawImages = packageData.file_url;
        else if (typeof packageData.file_url === 'string') rawImages = packageData.file_url.split(',');
        
        const gallery = rawImages.map(img => ({
          url: img.trim().startsWith('http') ? img.trim() : `${BACKEND_URL}${img.trim()}`,
          category: 'Venue'
        }));

        if (gallery.length === 0) {
          gallery.push({ url: 'https://placehold.co/1200x800/eeeeee/a3a3a3?text=Conference+Venue', category: 'General' });
        }
        
        const mappedPkg: ConferencePackage = {
          _id: String(packageData.id || packageData._id),
          packageType: packageData.package_type || "Conference Package",
          pricePerPerson: parseFloat(packageData.price_per_person || "0"),
          description: packageData.description || "",
          features: typeof packageData.features === 'string' 
            ? packageData.features.split(',').map((f: string) => f.trim()) 
            : (Array.isArray(packageData.features) ? packageData.features : []),
          gallery: gallery,
          minGuests: packageData.min_pax || packageData.minGuests || 10,
          maxCapacity: packageData.max_pax || packageData.maxCapacity || 50 
        };
        
        setPkg(mappedPkg);

        // Fetch unavailable dates
        try {
          const datesRes = await fetch(`${BACKEND_URL}/api/conferences/${packageId}/unavailable-dates`);
          if (datesRes.ok) {
            const datesData = await datesRes.json();
            if (datesData.status === 'success' && Array.isArray(datesData.data)) {
              const parsedDates = datesData.data.map((dateStr: string) => startOfDay(parseISO(dateStr)));
              setUnavailableDates(parsedDates);
            }
          }
        } catch (dateError) {
          console.error("Failed to fetch unavailable dates", dateError);
          // Non-blocking error, allow the package to load even if dates fail
        }

      } catch (err: any) {
        setPkg(null);
        setError("We couldn't load the details for this conference package. It may have been updated or removed.");
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchPackageDetailsAndDates();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [packageId]);

  useEffect(() => {
    document.body.style.overflow = (showGallery || isMobileFormOpen) ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [showGallery, isMobileFormOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node)) setIsCalendarOpen(false);
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(e.target as Node)) setIsCountryDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleShare = async (e?: React.MouseEvent) => {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    const shareData = { title: pkg?.packageType, text: `Check out the ${pkg?.packageType} at Guava Resort!`, url: window.location.href };
    if (navigator.share) { try { await navigator.share(shareData); } catch (err) {} } 
    else { try { await navigator.clipboard.writeText(window.location.href); alert("Link copied!"); } catch (err) {} }
  };

  const handleDateSelection = (currentDate: Date) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(currentDate);
      setEndDate(null);
    } else if (startDate && !endDate) {
      if (isBefore(currentDate, startDate)) {
        setStartDate(currentDate);
      } else {
        // Validate that no blocked dates exist within the selected range
        const range = eachDayOfInterval({ start: startDate, end: currentDate });
        const hasBlockedDateInRange = range.some(day => 
          unavailableDates.some(blockedDate => isSameDay(day, blockedDate))
        );

        if (hasBlockedDateInRange) {
          setToastMessage("Your selected range includes unavailable dates.");
          setTimeout(() => setToastMessage(null), 3500);
          setStartDate(currentDate); // Reset start date to the newly clicked date
          setEndDate(null);
        } else {
          setEndDate(currentDate);
          setIsCalendarOpen(false);
        }
      }
    }
  };

  const handleGuestChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '') {
      setGuests('');
      return;
    }
    const numVal = Number(val);
    if (pkg && numVal > pkg.maxCapacity) {
      setGuests(pkg.maxCapacity);
      setToastMessage(`Maximum capacity allowed is ${pkg.maxCapacity} guests.`);
      setTimeout(() => setToastMessage(null), 3500);
    } else {
      setGuests(numVal);
    }
  };

  const handleGuestBlur = () => {
    if (guests !== '' && pkg && Number(guests) < pkg.minGuests) {
      setGuests(pkg.minGuests);
      setToastMessage(`Minimum ${pkg.minGuests} guests required for this package.`);
      setTimeout(() => setToastMessage(null), 3500);
    }
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate) return alert("Please select an event date.");
    
    const guestCount = Number(guests);
    if (guests === '' || guestCount < (pkg?.minGuests || 10)) {
        return alert(`Minimum ${pkg?.minGuests || 10} guests required for this package.`);
    }
    if (guestCount > (pkg?.maxCapacity || 50)) {
        return alert(`Maximum ${pkg?.maxCapacity || 50} guests allowed for this package.`);
    }
    
    const fullPhoneNumber = `${countryCode}${phone.trim()}`;
    const finalEndDate = endDate || startDate;

    navigate('/conference-checkout', {
      state: {
        bookingType: 'conference',
        item: { _id: pkg?._id, title: pkg?.packageType, price: pkg?.pricePerPerson, gallery: pkg?.gallery },
        checkIn: startDate.toISOString(), 
        checkOut: finalEndDate.toISOString(),
        guests: guestCount,
        fullName,
        email,
        phone: fullPhoneNumber
      }
    });
  };

  const renderMonth = (year: number, month: number) => {
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = firstDay.getDay();
    const today = startOfDay(new Date());
    
    const days = [];
    for (let i = 0; i < startOffset; i++) days.push(<div key={`empty-${i}`} className="p-2"></div>);
    
    for (let i = 1; i <= daysInMonth; i++) {
      const currentDate = startOfDay(new Date(year, month, i));
      const isPast = isBefore(currentDate, today);
      const isBlocked = unavailableDates.some(blockedDate => isSameDay(currentDate, blockedDate));
      const isDisabled = isPast || isBlocked;
      
      const isSelectedStart = startDate && isSameDay(currentDate, startDate);
      const isSelectedEnd = endDate && isSameDay(currentDate, endDate);
      const isInRange = startDate && endDate && isAfter(currentDate, startDate) && isBefore(currentDate, endDate);
      
      let bgClass = "bg-transparent";
      let textClass = "text-gray-900 cursor-pointer hover:border-black";

      if (isDisabled) { 
        textClass = "text-gray-300 cursor-not-allowed line-through"; 
        bgClass = isBlocked ? "bg-gray-50" : "bg-transparent";
      } else if (isSelectedStart || isSelectedEnd) { 
        bgClass = "bg-[#FFB700]"; 
        textClass = "text-black font-bold border-[#FFB700]"; 
      } else if (isInRange) {
        bgClass = "bg-[#FFB700]/20";
        textClass = "text-gray-900 font-medium border-transparent";
      }

      days.push(
        <button 
          key={i} type="button" disabled={isDisabled} 
          onClick={() => handleDateSelection(currentDate)} 
          className={`w-10 h-10 flex items-center justify-center rounded-full text-sm border border-transparent transition-all ${bgClass} ${textClass}`}
        >
          {i}
        </button>
      );
    }

    return (
      <div className="flex-1 min-w-[280px]">
        <h4 className="text-center font-bold text-gray-900 mb-4">{format(firstDay, 'MMMM yyyy')}</h4>
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <div key={d} className="text-xs text-gray-500 font-bold w-10">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-y-1 gap-x-1 justify-items-center">{days}</div>
      </div>
    );
  };

  const renderBookingForm = () => (
    <>
      <div className="flex items-baseline gap-2 mb-6">
        <span className="text-2xl font-bold text-gray-900">KSh {pkg?.pricePerPerson.toLocaleString()}</span>
        <span className="text-gray-600 text-sm">/ person</span>
      </div>

      <form onSubmit={handleBookingSubmit} className="flex flex-col gap-4">
        <div className="border border-gray-400 rounded-xl flex flex-col bg-white">
          
          <div className={`relative ${isCalendarOpen ? 'z-[110]' : 'z-40'}`}>
            <div 
              onClick={() => setIsCalendarOpen(!isCalendarOpen)} 
              className="flex flex-col p-3 border-b border-gray-400 cursor-pointer hover:bg-gray-50 rounded-t-xl"
            >
              <label className="block text-[10px] font-bold uppercase mb-1 text-gray-700 cursor-pointer">Event Dates</label>
              <div className={`text-sm ${startDate ? 'text-gray-900' : 'text-gray-400'}`}>
                {startDate ? (
                  endDate ? `${format(startDate, 'MMM d')} - ${format(endDate, 'MMM d, yyyy')}` : format(startDate, 'MMM d, yyyy')
                ) : 'Select Date Range'}
              </div>
            </div>
            
            <AnimatePresence>
              {isCalendarOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} 
                  className="absolute top-full right-0 mt-2 bg-white border border-gray-200 rounded-2xl shadow-2xl p-6 w-[90vw] sm:w-[350px] max-w-[95vw]"
                >
                  <div className="flex justify-between items-center mb-4 absolute w-full left-0 px-6 top-6">
                    <button type="button" onClick={() => setViewDate(addDays(viewDate, -30))} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 z-10"><ChevronLeft size={20}/></button>
                    <button type="button" onClick={() => setViewDate(addDays(viewDate, 32))} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 z-10"><ChevronRight size={20}/></button>
                  </div>
                  <div className="pt-2">{renderMonth(viewDate.getFullYear(), viewDate.getMonth())}</div>
                  <div className="flex justify-end mt-4 pt-4 border-t border-gray-100">
                    <button type="button" onClick={() => { setStartDate(null); setEndDate(null); }} className="text-sm font-bold underline text-gray-600 hover:text-black">
                      Clear dates
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="p-3 w-full border-b border-gray-400">
            <div className="flex justify-between items-center mb-1">
              <label className="block text-[10px] font-bold uppercase text-gray-700">Attendees</label>
              <span className="text-[10px] text-gray-500">Min: {pkg?.minGuests} | Max: {pkg?.maxCapacity}</span>
            </div>
            <input 
              type="number" 
              min={pkg?.minGuests} 
              max={pkg?.maxCapacity} 
              value={guests} 
              onChange={handleGuestChange} 
              onBlur={handleGuestBlur}
              placeholder={`Enter guests (min ${pkg?.minGuests})`}
              className="w-full text-sm outline-none bg-transparent placeholder-gray-400" 
              required 
            />
          </div>
          
          <div className="p-3 border-b border-gray-400">
            <label className="block text-[10px] font-bold uppercase mb-1 text-gray-700">Full Name</label>
            <input type="text" placeholder="John Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full text-sm outline-none bg-transparent" required />
          </div>
          <div className="p-3 border-b border-gray-400">
            <label className="block text-[10px] font-bold uppercase mb-1 text-gray-700">Email Address</label>
            <input type="email" placeholder="john@company.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full text-sm outline-none bg-transparent" required />
          </div>
          
          <div className={`p-3 w-full flex items-center relative ${isCountryDropdownOpen ? 'z-[110]' : 'z-30'}`}>
            <div className="flex flex-col border-r border-gray-300 pr-3 mr-3 w-28 shrink-0 relative" ref={countryDropdownRef}>
              <label className="block text-[10px] font-bold uppercase mb-1 text-gray-700">Code</label>
              <button type="button" onClick={(e) => { e.preventDefault(); setIsCountryDropdownOpen(!isCountryDropdownOpen); }} className="w-full text-sm bg-transparent cursor-pointer flex items-center justify-between hover:bg-gray-50 py-1 rounded transition-colors">
                <span className="flex gap-1.5 items-center">{selectedCountry.flag} <span className="text-xs">{selectedCountry.code}</span></span>
                <ChevronDown size={14} className="text-gray-500 shrink-0" />
              </button>
              
              <AnimatePresence>
                {isCountryDropdownOpen && (
                  <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="absolute bottom-[calc(100%+8px)] left-[-10px] w-64 bg-white border border-gray-200 rounded-xl shadow-2xl overflow-hidden">
                    <div className="p-2 border-b border-gray-100 bg-gray-50 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <Search size={14} className="text-gray-400 ml-1 shrink-0" />
                      <input type="text" placeholder="Search country..." value={countrySearch} onChange={(e) => setCountrySearch(e.target.value)} className="w-full text-xs p-1 outline-none bg-transparent" autoFocus />
                    </div>
                    <div className="max-h-56 overflow-y-auto custom-scrollbar">
                      {filteredCountries.map((c, idx) => (
                        <div key={`${c.code}-${idx}`} onClick={() => { setCountryCode(c.code); setIsCountryDropdownOpen(false); setCountrySearch(''); }} className={`px-3 py-2 text-sm cursor-pointer flex items-center gap-3 transition-colors ${countryCode === c.code ? 'bg-[#FFB700]/10 font-bold' : 'hover:bg-gray-100'}`}>
                          <span className="text-lg shrink-0">{c.flag}</span>
                          <span className="flex-1 truncate text-xs">{c.name}</span>
                          <span className="text-gray-500 text-xs shrink-0">{c.code}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="flex flex-col flex-1">
              <label className="block text-[10px] font-bold uppercase mb-1 text-gray-700">Phone</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} placeholder="712 345 678" className="w-full text-sm outline-none bg-transparent placeholder-gray-400" required />
            </div>
          </div>
        </div>

        <button type="submit" className="w-full bg-[#FFB700] hover:bg-yellow-500 text-black font-bold py-3.5 rounded-xl transition-colors duration-300 text-lg shadow-md active:scale-95 mt-2">
          Reserve Package
        </button>

        <div className="flex justify-between items-center font-bold text-lg pt-6 mt-4 border-t border-gray-200">
          <span>Estimated Total</span>
          <span>
            KSh {
              pkg && guests !== '' ? (() => {
                const total = pkg.pricePerPerson * Number(guests);
                return total.toLocaleString();
              })() : 0
            }
          </span>
        </div>
      </form>
    </>
  );

  if (isLoading) return <PackageSkeleton />;
  
  if (error || !pkg) {
    return (
      <div className="min-h-[70vh] bg-gray-50 flex items-center justify-center pt-20 px-6">
        <div className="text-center bg-white p-10 rounded-[2rem] shadow-sm border border-gray-100 max-w-lg w-full">
          <AlertTriangle size={48} className="mx-auto text-gray-300 mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Package Unavailable</h2>
          <p className="text-gray-500 mb-8">{error}</p>
          <button onClick={() => navigate('/corporate')} className="bg-black text-white px-8 py-4 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-[#FFB700] hover:text-black transition-colors w-full">
            View Active Packages
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #e5e7eb; border-radius: 10px; }
        .lg\\:hidden .fixed.top-4.left-4.right-4.z-\\[100\\] { display: none !important; opacity: 0 !important; pointer-events: none !important; }
        .global-nav, .search-bar, nav.top-0, header.fixed, [data-testid="navbar"] { display: none !important; opacity: 0 !important; pointer-events: none !important; }
      `}</style>
      
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: -20, x: '-50%' }} 
            className="fixed top-6 left-1/2 z-[2000] bg-black text-white px-6 py-3 rounded-full shadow-2xl text-sm font-bold flex items-center gap-2 whitespace-nowrap"
          >
            <AlertTriangle size={16} className="text-[#FFB700]" /> {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showGallery && (
          <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 100 }} transition={{ type: "spring", damping: 25, stiffness: 200 }} className="fixed inset-0 z-[300] bg-white overflow-y-auto">
            <div className="sticky top-0 bg-white/90 backdrop-blur-md px-6 py-4 flex justify-between items-center z-10 border-b border-gray-100">
              <button onClick={() => setShowGallery(false)} className="flex items-center justify-center w-10 h-10 hover:bg-gray-100 rounded-full transition-colors"><X size={24} className="text-gray-900" /></button>
            </div>
            <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pkg.gallery.map((img, idx) => (
                  <motion.div layout key={idx} className={`${idx % 3 === 0 ? 'md:col-span-2' : 'col-span-1'} w-full relative group`}>
                    <img src={img.url} alt="Conference Venue" loading="lazy" className="w-full h-auto object-cover rounded-xl bg-gray-100" />
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-white pb-[200px] lg:pb-0">
        <Helmet>
          <title>{pkg.packageType} | Corporate Events at Guava Resort</title>
          <meta name="description" content={(pkg?.description || '').substring(0, 150)} />
          <meta name="keywords" content={`Guava Resort, ${pkg.packageType}, Corporate Event, Conference Package, Kenya Events`} />
          <link rel="canonical" href={typeof window !== 'undefined' ? window.location.href : ''} />
          <meta property="og:title" content={`${pkg.packageType} | Guava Resort Conferences`} />
          <meta property="og:description" content={`Host your next event with our ${pkg.packageType} package for KSh ${pkg.pricePerPerson.toLocaleString()}.`} />
          <meta property="og:image" content={pkg.gallery[0]?.url || "https://placehold.co/1200x800/eeeeee/a3a3a3?text=Conference+Venue"} />
          <script type="application/ld+json">
            {generatePackageSchema(pkg)}
          </script>
        </Helmet>
        
        {/* Mobile Header Image Slider */}
        <div className="lg:hidden relative h-[55vh] md:h-[65vh] w-full group">
          <AnimatePresence initial={false}>
            <motion.img 
              key={mobileImgIndex} src={pkg.gallery[mobileImgIndex]?.url || 'https://placehold.co/800x600/eeeeee/a3a3a3?text=Venue'} 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} 
              alt="Venue" className="absolute inset-0 w-full h-full object-cover bg-gray-100" onClick={() => setShowGallery(true)} 
            />
          </AnimatePresence>
          <div className="absolute top-0 left-0 right-0 p-4 pt-10 flex justify-between items-center z-30 bg-gradient-to-b from-black/40 to-transparent">
            <button onClick={() => navigate('/corporate')} className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md text-gray-900 hover:bg-white active:scale-95"><ArrowLeft size={20} /></button>
            <button onClick={handleShare} className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md text-gray-900 hover:bg-white active:scale-95"><Share size={18} /></button>
          </div>
          {pkg.gallery.length > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); setMobileImgIndex(prev => prev === 0 ? pkg.gallery.length - 1 : prev - 1); }} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-md z-20 text-gray-900"><ChevronLeft size={20} /></button>
              <button onClick={(e) => { e.stopPropagation(); setMobileImgIndex(prev => prev === pkg.gallery.length - 1 ? 0 : prev + 1); }} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-md z-20 text-gray-900"><ChevronRight size={20} /></button>
              <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-1.5 z-20">
                {pkg.gallery.map((_, idx) => <div key={idx} className={`h-1.5 rounded-full transition-all ${mobileImgIndex === idx ? 'w-3 bg-white' : 'w-1.5 bg-white/60'}`} />)}
              </div>
            </>
          )}
        </div>

        {/* Mobile Header Title */}
        <div className="lg:hidden relative -mt-6 bg-white rounded-t-[32px] pt-8 px-6 pb-6 z-20 shadow-[0_-8px_30px_rgba(0,0,0,0.1)]">
          <h1 className="text-[28px] font-bold text-gray-900 leading-tight mb-2">{pkg.packageType}</h1>
          <p className="text-[15px] font-medium text-gray-800 mb-1">Corporate Events at Guava</p>
          <p className="text-[15px] text-gray-600 mb-2">Up to {pkg.maxCapacity} attendees · Premium amenities</p>
        </div>

        <main className="lg:pt-32 pb-8 px-6 md:px-16 lg:px-40 max-w-[1600px] mx-auto">
          {/* Desktop Header & Bento Collage */}
          <div className="hidden lg:block">
            <button onClick={() => navigate('/corporate')} className="text-gray-500 hover:text-black flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-6 transition-colors">
              <ArrowLeft size={16} /> Back to Packages
            </button>
            <div className="flex justify-between items-start mb-2">
              <h1 className="text-4xl font-bold text-gray-900">{pkg.packageType}</h1>
              <button onClick={handleShare} className="flex items-center gap-2 hover:bg-gray-100 px-4 py-2 rounded-lg transition-colors text-sm font-bold underline"><Share size={16} /> Share</button>
            </div>

            {/* Location Marker Aligned with Rooms */}
            <div className="flex items-center gap-2 text-sm text-gray-600 font-medium mb-6">
              <span className="flex items-center gap-1.5 text-gray-900 font-medium">
                <MapPin size={16} className="text-[#FFB700]"/> Butere, Kakamega County
              </span>
            </div>

            {/* Desktop Bento Grid matched to Room Page */}
            {pkg.gallery.length > 0 && (
              <div className={`relative grid gap-2 h-[60vh] rounded-2xl overflow-hidden mb-12 bg-gray-100 ${pkg.gallery.length >= 5 ? 'grid-cols-4 grid-rows-2' : 'grid-cols-2 grid-rows-1'}`}>
                <div className={`${pkg.gallery.length >= 5 ? 'col-span-2 row-span-2' : 'col-span-1 row-span-1'} h-full cursor-pointer overflow-hidden group`} onClick={() => setShowGallery(true)}>
                  <img src={pkg.gallery[0]?.url} alt="Main" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                
                {pkg.gallery.length >= 5 ? (
                  pkg.gallery.slice(1, 5).map((img, idx) => (
                    <div key={idx} className="col-span-1 row-span-1 h-full cursor-pointer overflow-hidden group" onClick={() => setShowGallery(true)}>
                      <img src={img?.url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  ))
                ) : (
                  pkg.gallery.slice(1, 2).map((img, idx) => (
                    <div key={idx} className="col-span-1 row-span-1 h-full cursor-pointer overflow-hidden group" onClick={() => setShowGallery(true)}>
                      <img src={img?.url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  ))
                )}
                
                <button onClick={() => setShowGallery(true)} className="absolute bottom-6 right-6 z-20 bg-white border border-gray-900 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-gray-100 transition-colors shadow-md">
                  <LayoutGrid size={16} /> Show all photos
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col lg:flex-row gap-12 relative">
            <div className="w-full lg:w-[65%]">
              
              <div className="hidden lg:block pb-6 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Corporate Events at Guava</h2>
                <p className="text-gray-600">Up to {pkg.maxCapacity} attendees · Premium amenities</p>
              </div>

              <div className="py-8 border-b border-gray-200 border-t lg:border-t-0">
                <h2 className="text-xl font-bold text-gray-900 mb-4">About this package</h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-line">{pkg.description}</p>
              </div>

              <div className="py-8">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Included Features</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
                  {pkg.features?.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-4 text-gray-800 font-medium">
                      <CheckCircle size={20} className="text-[#FFB700] shrink-0 mt-0.5" /><span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="hidden lg:block w-[35%] relative" ref={calendarRef}>
              <div className="sticky top-32 bg-white border border-gray-200 rounded-3xl p-6 shadow-xl">
                {renderBookingForm()}
              </div>
            </div>
          </div>
        </main>

        {/* Mobile Sticky Booking Bar */}
        <div className="lg:hidden fixed bottom-[85px] left-4 right-4 bg-white border border-gray-200 p-3 px-4 z-[90] flex justify-between items-center shadow-[0_8px_30px_rgba(0,0,0,0.12)] rounded-2xl">
          <div className="flex flex-col">
            <span className="font-bold text-gray-900 text-[15px]">KSh {pkg.pricePerPerson.toLocaleString()}</span>
            <span className="text-xs text-gray-500 font-medium mt-0.5 underline">/ Person</span>
          </div>
          <button onClick={() => setIsMobileFormOpen(true)} className="bg-[#FFB700] active:scale-95 text-black px-6 py-3 rounded-xl font-bold text-sm transition-transform shadow-sm">
            Book Package
          </button>
        </div>

        <AnimatePresence>
          {isMobileFormOpen && (
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: "spring", damping: 25, stiffness: 200 }} className="fixed inset-0 z-[200] bg-white overflow-y-auto">
              <div className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-gray-100 p-4 flex items-center z-10">
                <button onClick={() => setIsMobileFormOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X size={24} /></button>
                <h2 className="font-bold text-lg flex-1 text-center pr-8">Book Conference</h2>
              </div>
              <div className="p-6 pb-24" ref={calendarRef}>
                {renderBookingForm()}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default ConferenceDetailsPage;