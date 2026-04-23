import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { parseISO, isValid, format, addDays, startOfDay, isBefore } from 'date-fns';
import { 
  Share, LayoutGrid, X, 
  ChevronLeft, ChevronRight, ArrowLeft, ChevronDown, Search,
  Wifi, Tv, Wind, Coffee, Droplets, CheckCircle, BedDouble, Bath,
  MapPin
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';

import { trackLead } from '../utils/analytics';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

// --- Interfaces ---
interface GalleryImage { url: string; category: string; }
interface RoomSpace { category: string; image: string; description: string; }
interface FullRoomData {
  id: string; title: string; price: number; guests: number;
  bedrooms: number; beds: number; baths: number; 
  longDescription: string; gallery: GalleryImage[]; spaces: RoomSpace[]; amenities: string[];
}
interface CountryData { name: string; code: string; flag: string; }

// --- Skeleton Loader ---
const RoomSkeleton: React.FC = () => (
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

const RoomDetailsPage: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const initialState = location.state as any;
  
  // Data State
  const [room, setRoom] = useState<FullRoomData | null>(null);
  const [bookedDates, setBookedDates] = useState<string[]>([]); 
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // UI State
  const [showGallery, setShowGallery] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('All');
  const [isMobileFormOpen, setIsMobileFormOpen] = useState<boolean>(false);
  const [mobileImgIndex, setMobileImgIndex] = useState<number>(0);

  // Booking Form State
  const [isCalendarOpen, setIsCalendarOpen] = useState<boolean>(false);
  const [viewDate, setViewDate] = useState<Date>(
    initialState?.checkIn && isValid(parseISO(initialState.checkIn)) 
      ? startOfDay(parseISO(initialState.checkIn)) 
      : startOfDay(new Date())
  );
  
  const [checkIn, setCheckIn] = useState<Date | null>(
    initialState?.checkIn && isValid(parseISO(initialState.checkIn)) 
      ? startOfDay(parseISO(initialState.checkIn)) 
      : null
  );
  
  const [checkOut, setCheckOut] = useState<Date | null>(
    initialState?.checkOut && isValid(parseISO(initialState.checkOut)) 
      ? startOfDay(parseISO(initialState.checkOut)) 
      : null
  );
  
  const [guests, setGuests] = useState<string>(initialState?.guests || '1');
  const [fullName, setFullName] = useState<string>(initialState?.fullName || '');
  const [email, setEmail] = useState<string>(initialState?.email || '');
  const [phone, setPhone] = useState<string>(initialState?.phone ? initialState.phone.replace('+254', '') : '');

  // Country Codes State
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [countryCode, setCountryCode] = useState<string>('+254');
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState<boolean>(false);
  const [countrySearch, setCountrySearch] = useState<string>('');

  const calendarRef = useRef<HTMLDivElement>(null);
  const countryDropdownRef = useRef<HTMLDivElement>(null);

  // --- 1. Fetch Country Codes ---
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await fetch('https://restcountries.com/v3.1/all?fields=name,idd,flag');
        if (!res.ok) throw new Error("Failed to fetch countries");
        const data = await res.json();
        
        const formattedData: CountryData[] = data
          .filter((c: any) => c?.idd?.root)
          .map((c: any) => {
            const suffix = c.idd.suffixes?.length === 1 ? c.idd.suffixes[0] : '';
            return { name: c.name.common, code: `${c.idd.root}${suffix}`, flag: c.flag };
          })
          .sort((a: CountryData, b: CountryData) => a.name.localeCompare(b.name));
          
        const uniqueCountries = formattedData.filter((v, i, a) => a.findIndex(t => (t.code === v.code && t.name === v.name)) === i);
        setCountries(uniqueCountries);
      } catch (error) {
        // Fallback gracefully without crashing
        setCountries([{ name: 'Kenya', code: '+254', flag: '🇰🇪' }]);
      }
    };
    fetchCountries();
  }, []);

  const filteredCountries = useMemo(() => {
    return countries.filter(country => 
      country.name.toLowerCase().includes(countrySearch.toLowerCase()) || 
      country.code.includes(countrySearch)
    );
  }, [countries, countrySearch]);

  const selectedCountry = useMemo(() => {
    return countries.find(c => c.code === countryCode) || { name: 'Kenya', code: '+254', flag: '🇰🇪' };
  }, [countries, countryCode]);

  // --- 2. Fetch Room & Availability ---
  useEffect(() => {
    const fetchRoomData = async () => {
      if (!roomId) return;
      setIsLoading(true);
      setError(null);
      
      try {
        // 1. Fetch Room Details
        const res = await fetch(`${BACKEND_URL}/api/rooms`);
        if (!res.ok) throw new Error('Failed to connect to our servers. Please check your connection.');
        
        const responseData = await res.json();
        const roomsArray = responseData?.data?.rooms || responseData?.data || responseData || [];
        
        const roomData = roomsArray.find((r: any) => String(r.id) === String(roomId) || String(r._id) === String(roomId));
        if (!roomData) throw new Error("We couldn't find the room you're looking for. It may have been removed.");
        
        // Defensive mapping to prevent crashes on malformed data
        const mappedRoom: FullRoomData = {
          id: String(roomData.id || roomData._id || roomId),
          title: roomData.name || "Luxury Suite", 
          price: Math.max(0, parseFloat(roomData.pricePerNightKsh) || 0),
          guests: roomData.capacity?.adults ? (roomData.capacity.adults + (roomData.capacity.children || 0)) : (roomData.maxGuests || 4), 
          bedrooms: roomData.bedrooms || 1, 
          beds: roomData.beds || 1, 
          baths: roomData.baths || 1, 
          longDescription: roomData.description || "Experience the best stay with our curated amenities.", 
          gallery: Array.isArray(roomData.images) && roomData.images.length > 0 
            ? roomData.images.map((img: string) => ({ 
                url: img.startsWith('http') ? img : `${BACKEND_URL}${img}`, 
                category: 'Room View' 
              })) 
            : [{ url: 'https://placehold.co/1200x800/eeeeee/a3a3a3?text=No+Image+Available', category: 'General' }], 
          spaces: Array.isArray(roomData.spaces) ? roomData.spaces : [], 
          amenities: Array.isArray(roomData.amenities) ? roomData.amenities : ['Wi-Fi', 'Air Conditioning'] 
        };
        
        setRoom(mappedRoom);
        trackLead('view_room', { roomId: mappedRoom.id, roomTitle: mappedRoom.title });

        // 2. Fetch Blocked Dates (Safari-Safe Parsing)
        try {
          const datesRes = await fetch(`${BACKEND_URL}/api/bookings/dates/${roomId}`);
          if (datesRes.ok) {
            const datesData = await datesRes.json();
            const allBlockedDates = new Set<string>();
            
            const payload = datesData?.data || datesData || {};
            const bookings = Array.isArray(payload.bookings) ? payload.bookings : [];
            const manualBlocks = Array.isArray(payload.manualBlocks) ? payload.manualBlocks : [];

            // Parse Bookings
            bookings.forEach((booking: any) => {
              if (!booking.check_in_date || !booking.check_out_date) return;
              
              const safeStart = String(booking.check_in_date).replace(' ', 'T').replace(/\//g, '-');
              const safeEnd = String(booking.check_out_date).replace(' ', 'T').replace(/\//g, '-');
              
              const start = startOfDay(parseISO(safeStart));
              const end = startOfDay(parseISO(safeEnd));
              
              if (!isValid(start) || !isValid(end)) return;

              let current = start;
              while (current <= end) {
                allBlockedDates.add(format(current, 'yyyy-MM-dd'));
                current = addDays(current, 1);
              }
            });

            // Parse Manual Blocks
            manualBlocks.forEach((block: any) => {
               if (block.blocked_date) {
                 const safeDate = String(block.blocked_date).replace(' ', 'T').replace(/\//g, '-');
                 const d = startOfDay(parseISO(safeDate));
                 if (isValid(d)) {
                   allBlockedDates.add(format(d, 'yyyy-MM-dd'));
                 }
               }
            });

            setBookedDates(Array.from(allBlockedDates));
          }
        } catch (dateErr) {
          console.error("Non-fatal: Failed to fetch booked dates", dateErr);
        }

      } catch (err: any) {
        console.error("Room fetch error:", err);
        setError(err.message || "An unexpected error occurred while loading this room.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoomData();
    window.scrollTo(0, 0);
  }, [roomId]);

  // --- 3. UI Effects ---
  useEffect(() => {
    document.body.style.overflow = (showGallery || isMobileFormOpen) ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [showGallery, isMobileFormOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) setIsCalendarOpen(false);
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target as Node)) setIsCountryDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // --- 4. Helper Functions ---
  const handleShare = async (e?: React.MouseEvent) => {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    const shareData = { title: room?.title, text: `Check out the beautiful ${room?.title} at Guava Resort!`, url: window.location.href };
    if (navigator.share) { try { await navigator.share(shareData); } catch (err) {} } 
    else { try { await navigator.clipboard.writeText(window.location.href); alert("Room link copied!"); } catch (err) {} }
  };

  const getAmenityIcon = useCallback((amenity: string) => {
    const a = amenity.toLowerCase();
    if(a.includes('wifi') || a.includes('internet')) return <Wifi size={24} className="text-gray-700 shrink-0" />;
    if(a.includes('tv') || a.includes('television')) return <Tv size={24} className="text-gray-700 shrink-0" />;
    if(a.includes('air') || a.includes('ac') || a.includes('climate')) return <Wind size={24} className="text-gray-700 shrink-0" />;
    if(a.includes('coffee') || a.includes('tea') || a.includes('breakfast')) return <Coffee size={24} className="text-gray-700 shrink-0" />;
    if(a.includes('shower') || a.includes('bath') || a.includes('pool')) return <Droplets size={24} className="text-gray-700 shrink-0" />;
    return <CheckCircle size={24} className="text-gray-700 shrink-0" />;
  }, []);

  // --- 5. Date & Calendar Logic ---
  const isDateBooked = useCallback((date: Date) => {
    return bookedDates.includes(format(date, 'yyyy-MM-dd'));
  }, [bookedDates]);

  const handleDateClick = (date: Date) => {
    const today = startOfDay(new Date());
    if (isBefore(date, today) || isDateBooked(date)) return; 
    
    if (!checkIn || (checkIn && checkOut)) { 
      setCheckIn(date); 
      setCheckOut(null); 
    } else if (isBefore(date, checkIn)) {
      setCheckIn(date); 
    } else { 
      let hasBookedDatesInRange = false;
      let current = startOfDay(checkIn);
      const end = startOfDay(date);
      
      while (current <= end) {
        if (isDateBooked(current)) { 
          hasBookedDatesInRange = true; 
          break; 
        }
        current = addDays(current, 1);
      }

      if (hasBookedDatesInRange) { 
        setCheckIn(date); 
        setCheckOut(null); 
      } else { 
        setCheckOut(date); 
        setIsCalendarOpen(false); 
      }
    }
  };

  const nextMonth = () => setViewDate(addDays(viewDate, 32));
  const prevMonth = () => setViewDate(addDays(viewDate, -30));
  
  const formatDateString = (date: Date | null) => {
    return date && isValid(date) ? format(date, 'MMM d') : 'Add date';
  };

  const renderMonth = (year: number, month: number) => {
    const firstDayOfMonth = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = firstDayOfMonth.getDay();
    const today = startOfDay(new Date());
    
    const days = [];
    for (let i = 0; i < startOffset; i++) days.push(<div key={`empty-${i}`} className="p-2"></div>);
    
    for (let i = 1; i <= daysInMonth; i++) {
      const currentDate = startOfDay(new Date(year, month, i));
      const isPast = isBefore(currentDate, today);
      const booked = isDateBooked(currentDate);
      
      const isCheckIn = checkIn && format(checkIn, 'yyyy-MM-dd') === format(currentDate, 'yyyy-MM-dd');
      const isCheckOut = checkOut && format(checkOut, 'yyyy-MM-dd') === format(currentDate, 'yyyy-MM-dd');
      const isBetween = checkIn && checkOut && isBefore(checkIn, currentDate) && isBefore(currentDate, checkOut);
      
      let bgClass = "bg-transparent";
      let textClass = "text-gray-900 cursor-pointer hover:border-black";

      if (isPast) { 
        textClass = "text-gray-300 cursor-not-allowed line-through"; 
      } else if (booked) { 
        bgClass = "bg-gray-100"; 
        textClass = "text-gray-400 cursor-not-allowed line-through"; 
      } else if (isCheckIn || isCheckOut) { 
        bgClass = "bg-[#FFB700]"; 
        textClass = "text-black font-bold border-[#FFB700]"; 
      } else if (isBetween) { 
        bgClass = "bg-[#FFB700]/20"; 
        textClass = "text-black"; 
      }

      days.push(
        <button 
          key={i} 
          type="button" 
          disabled={isPast || booked} 
          onClick={() => handleDateClick(currentDate)} 
          className={`w-10 h-10 flex items-center justify-center rounded-full text-sm border border-transparent transition-all ${bgClass} ${textClass}`}
        >
          {i}
        </button>
      );
    }

    return (
      <div className="flex-1 min-w-[280px]">
        <h4 className="text-center font-bold text-gray-900 mb-4">{format(firstDayOfMonth, 'MMMM yyyy')}</h4>
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <div key={d} className="text-xs text-gray-500 font-bold w-10">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-y-1 gap-x-1 justify-items-center">{days}</div>
      </div>
    );
  };

  // --- 6. Form Submission ---
  const handleBookingSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Strict Validation
    if (!checkIn || !checkOut || !isValid(checkIn) || !isValid(checkOut)) {
      alert("Please select valid check-in and check-out dates.");
      return;
    }
    
    if (fullName.trim().length < 2 || email.trim().length < 5 || phone.trim().length < 6) {
      alert("Please provide complete contact information.");
      return;
    }

    // Final Double-Check for booked dates in range
    let current = startOfDay(checkIn);
    let hasBlockedDate = false;
    
    while (current <= checkOut) {
      if (isDateBooked(current)) { hasBlockedDate = true; break; }
      current = addDays(current, 1);
    }
    
    if (hasBlockedDate) {
      alert("Some dates in your selection have just become unavailable. Please adjust your dates.");
      return; 
    }

    const fullPhoneNumber = `${countryCode}${phone.trim()}`;
    const nightsCalculated = Math.max(1, Math.round((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)));
    const revenue = (room?.price ?? 0) * nightsCalculated;

    trackLead('start_booking', { 
      roomId: room?.id, 
      roomName: room?.title, 
      nights: nightsCalculated, 
      potentialRevenue: revenue 
    });

    if (BACKEND_URL) {
      fetch(`${BACKEND_URL}/api/analytics/intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          roomId: room?.id, 
          roomName: room?.title, 
          guestName: fullName.trim(), 
          email: email.trim(), 
          phone: fullPhoneNumber, 
          checkIn: checkIn.toISOString(), 
          checkOut: checkOut.toISOString(), 
          potentialRevenue: revenue 
        })
      }).catch(() => {/* Silent catch in production */});
    }

    navigate('/checkout', {
      state: { 
        room, 
        checkIn: checkIn.toISOString(), 
        checkOut: checkOut.toISOString(), 
        guests: Number(guests), 
        fullName: fullName.trim(), 
        email: email.trim(), 
        phone: fullPhoneNumber, 
        nights: nightsCalculated 
      }
    });
  };

  // --- Render Return ---
  if (isLoading) return <RoomSkeleton />;
  
  if (error || !room) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Room Unavailable</h2>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">{error || "We couldn't load the details for this room."}</p>
        <button 
          onClick={() => navigate('/rooms')} 
          className="bg-black text-white px-8 py-4 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-yellow-600 transition-colors"
        >
          Browse All Rooms
        </button>
      </div>
    );
  }

  const categories = ['All', ...Array.from(new Set(room.gallery.map(img => img.category)))];
  const filteredGallery = activeTab === 'All' ? room.gallery : room.gallery.filter(img => img.category === activeTab);
  
  const nights = (checkIn && checkOut && isValid(checkIn) && isValid(checkOut)) 
    ? Math.max(1, Math.round((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24))) 
    : 1;

  const renderBookingForm = () => (
    <>
      <div className="flex items-baseline gap-2 mb-6">
        <span className="text-2xl font-bold text-gray-900">KSh {room.price.toLocaleString()}</span>
        <span className="text-gray-600 text-sm">/ night</span>
      </div>
      
      <form onSubmit={handleBookingSubmit} className="flex flex-col">
        <div className="border border-gray-400 rounded-xl mb-4 flex flex-col bg-white">
          
          <div className="relative z-[100]">
            <div 
              onClick={() => setIsCalendarOpen(!isCalendarOpen)} 
              className="flex flex-col p-3 border-b border-gray-400 cursor-pointer hover:bg-gray-50 rounded-t-xl"
            >
              <label className="block text-[10px] font-bold uppercase mb-1 text-gray-700 cursor-pointer">Dates</label>
              <div className={`text-sm ${checkIn || checkOut ? 'text-gray-900' : 'text-gray-400'}`}>
                {checkIn ? formatDateString(checkIn) : 'Add dates'} {checkOut && ` - ${formatDateString(checkOut)}`}
              </div>
            </div>
            
            <AnimatePresence>
              {isCalendarOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -10 }} 
                  className="absolute top-full right-0 mt-2 bg-white border border-gray-200 rounded-2xl shadow-2xl p-6 z-[100] w-[90vw] sm:w-[650px] max-w-[95vw] -ml-4 md:ml-0"
                >
                  <div className="flex justify-between items-center mb-4 absolute w-full left-0 px-6 top-6">
                    <button type="button" onClick={prevMonth} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 z-10"><ChevronLeft size={20}/></button>
                    <button type="button" onClick={nextMonth} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 z-10"><ChevronRight size={20}/></button>
                  </div>
                  <div className="flex flex-col md:flex-row gap-8 justify-between relative pt-2">
                    {renderMonth(viewDate.getFullYear(), viewDate.getMonth())}
                    <div className="hidden md:block">{renderMonth(viewDate.getFullYear(), viewDate.getMonth() + 1)}</div>
                  </div>
                  <div className="flex justify-end mt-4 pt-4 border-t border-gray-100">
                    <button type="button" onClick={() => { setCheckIn(null); setCheckOut(null); }} className="text-sm font-bold underline text-gray-600 hover:text-black">
                      Clear dates
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="p-3 w-full border-b border-gray-400">
            <label className="block text-[10px] font-bold uppercase mb-1 text-gray-700">Guests</label>
            <select required value={guests} onChange={(e) => setGuests(e.target.value)} className="w-full text-sm outline-none bg-transparent cursor-pointer appearance-none">
              {Array.from({ length: Math.min(6, room.guests) }, (_, i) => i + 1).map(num => (
                <option key={num} value={num}>{num} guest{num > 1 && 's'}</option>
              ))}
            </select>
          </div>
          
          <div className="p-3 w-full border-b border-gray-400">
            <label className="block text-[10px] font-bold uppercase mb-1 text-gray-700">Full Name</label>
            <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="John Doe" className="w-full text-sm outline-none bg-transparent placeholder-gray-400" required />
          </div>
          
          <div className="p-3 w-full border-b border-gray-400">
            <label className="block text-[10px] font-bold uppercase mb-1 text-gray-700">Email Address</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" className="w-full text-sm outline-none bg-transparent placeholder-gray-400" required />
          </div>
          
          <div className="p-3 w-full flex items-center relative z-50">
            <div className="flex flex-col border-r border-gray-300 pr-3 mr-3 w-28 shrink-0 relative" ref={countryDropdownRef}>
              <label className="block text-[10px] font-bold uppercase mb-1 text-gray-700">Code</label>
              <button type="button" onClick={(e) => { e.preventDefault(); setIsCountryDropdownOpen(!isCountryDropdownOpen); }} className="w-full text-sm bg-transparent cursor-pointer flex items-center justify-between hover:bg-gray-50 py-1 rounded transition-colors">
                <span className="flex gap-1.5 items-center">{selectedCountry.flag} <span className="text-xs">{selectedCountry.code}</span></span>
                <ChevronDown size={14} className="text-gray-500 shrink-0" />
              </button>
              
              <AnimatePresence>
                {isCountryDropdownOpen && (
                  <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="absolute top-[calc(100%+8px)] left-[-10px] w-64 bg-white border border-gray-200 rounded-xl shadow-2xl z-[300] overflow-hidden">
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
        
        <button type="submit" className="w-full bg-[#FFB700] hover:bg-yellow-500 text-black font-bold py-3.5 rounded-xl transition-colors duration-300 text-lg shadow-md active:scale-95">
          Reserve Space
        </button>
      </form>
      
      <div className="flex justify-between items-center font-bold text-lg pt-6 mt-4 border-t border-gray-200">
        <span>Total</span>
        <span>KSh {(room.price * nights).toLocaleString()}</span>
      </div>
    </>
  );

  return (
    <>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #e5e7eb; border-radius: 10px; }
        
        /* HIDDEN GLOBAL MOBILE SEARCH COMPONENT ON THIS PAGE TO PREVENT OVERLAPPING BUTTONS */
        .lg\\:hidden .fixed.top-4.left-4.right-4.z-\\[100\\] {
           display: none !important;
        }
      `}</style>
      
      <AnimatePresence>
        {showGallery && (
          <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 100 }} transition={{ type: "spring", damping: 25, stiffness: 200 }} className="fixed inset-0 z-[300] bg-white overflow-y-auto">
            <div className="sticky top-0 bg-white/90 backdrop-blur-md px-6 py-4 flex justify-between items-center z-10 border-b border-gray-100">
              <button onClick={() => setShowGallery(false)} className="flex items-center justify-center w-10 h-10 hover:bg-gray-100 rounded-full transition-colors"><X size={24} className="text-gray-900" /></button>
              <div className="hidden md:flex gap-2">
                {categories.map(cat => (
                  <button key={cat} type="button" onClick={() => setActiveTab(cat)} className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${activeTab === cat ? 'bg-black text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{cat}</button>
                ))}
              </div>
            </div>
            <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnimatePresence mode="popLayout">
                  {filteredGallery.map((img, idx) => (
                    <motion.div layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} key={`${img.url}-${idx}`} className={`${idx % 3 === 0 ? 'md:col-span-2' : 'col-span-1'} w-full relative group`}>
                      <img src={img.url} alt={img.category} loading="lazy" className="w-full h-auto object-cover rounded-xl bg-gray-100" />
                      <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">{img.category}</div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-white pb-[200px] lg:pb-0">
        
        <Helmet>
          <title>{room.title} | Guava Resort Butere</title>
          <meta name="description" content={room.longDescription.substring(0, 150)} />
        </Helmet>

        {/* Mobile Header Image Slider */}
        <div className="lg:hidden relative h-[55vh] md:h-[65vh] w-full group">
          <AnimatePresence initial={false}>
            <motion.img 
              key={mobileImgIndex} 
              src={room.gallery[mobileImgIndex]?.url || 'https://placehold.co/800x600/eeeeee/a3a3a3?text=Room'} 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              transition={{ duration: 0.3 }} 
              alt="Main" 
              className="absolute inset-0 w-full h-full object-cover bg-gray-100" 
              onClick={() => setShowGallery(true)} 
            />
          </AnimatePresence>
          <div className="absolute top-0 left-0 right-0 p-4 pt-10 flex justify-between items-center z-30 bg-gradient-to-b from-black/40 to-transparent">
            <button onClick={() => navigate('/rooms')} className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md text-gray-900 hover:bg-white transition-colors"><ArrowLeft size={20} /></button>
            <button onClick={handleShare} className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md text-gray-900 hover:bg-white transition-colors"><Share size={18} /></button>
          </div>
          {room.gallery.length > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); setMobileImgIndex((prev) => (prev === 0 ? room.gallery.length - 1 : prev - 1)); }} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-md z-20 text-gray-900 hover:bg-white"><ChevronLeft size={20} /></button>
              <button onClick={(e) => { e.stopPropagation(); setMobileImgIndex((prev) => (prev === room.gallery.length - 1 ? 0 : prev + 1)); }} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-md z-20 text-gray-900 hover:bg-white"><ChevronRight size={20} /></button>
              <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-1.5 z-20">
                {room.gallery.map((_, idx) => <div key={idx} className={`h-1.5 rounded-full transition-all ${mobileImgIndex === idx ? 'w-3 bg-white' : 'w-1.5 bg-white/60'}`} />)}
              </div>
            </>
          )}
        </div>

        {/* Mobile Header Title */}
        <div className="lg:hidden relative -mt-6 bg-white rounded-t-[32px] pt-8 px-6 pb-6 z-20 shadow-[0_-8px_30px_rgba(0,0,0,0.1)]">
          <h1 className="text-[28px] font-bold text-gray-900 leading-tight mb-2">{room.title}</h1>
          <p className="text-[15px] font-medium text-gray-800 mb-1">Premium Suite in Butere, Kenya</p>
          <p className="text-[15px] text-gray-600 mb-2">{room.guests} guests · {room.bedrooms} bedrooms · {room.beds} beds · {room.baths} baths</p>
        </div>

        <main className="lg:pt-32 pb-8 px-6 md:px-16 lg:px-40 max-w-[1600px] mx-auto">
          
          {/* Desktop Header & Bento Collage */}
          <div className="hidden lg:block">
            <button type="button" onClick={() => navigate('/rooms')} className="text-gray-500 hover:text-black flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-6 transition-colors"><ArrowLeft size={16} /> Back to Accommodations</button>
            <div className="flex justify-between items-start mb-2">
              <h1 className="text-4xl font-bold text-gray-900">{room.title}</h1>
              <button onClick={handleShare} className="flex items-center gap-2 hover:bg-gray-100 px-4 py-2 rounded-lg transition-colors text-sm font-bold underline"><Share size={16} /> Share</button>
            </div>
            
            {/* Replaced Reviews with Clean Location Marker */}
            <div className="flex items-center gap-2 text-sm text-gray-600 font-medium mb-6">
              <span className="flex items-center gap-1.5 text-gray-900 font-medium">
                <MapPin size={16} className="text-[#FFB700]"/> Butere, Kakamega County
              </span>
            </div>
            
            {/* Desktop Bento Grid - Intelligently handles 5+ images vs fewer images */}
            {room.gallery.length > 0 && (
              <div className={`relative grid gap-2 h-[60vh] rounded-2xl overflow-hidden mb-12 bg-gray-100 ${room.gallery.length >= 5 ? 'grid-cols-4 grid-rows-2' : 'grid-cols-2 grid-rows-1'}`}>
                <div className={`${room.gallery.length >= 5 ? 'col-span-2 row-span-2' : 'col-span-1 row-span-1'} h-full cursor-pointer overflow-hidden group`} onClick={() => setShowGallery(true)}>
                  <img src={room.gallery[0]?.url} alt="Main" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                
                {room.gallery.length >= 5 ? (
                  room.gallery.slice(1, 5).map((img, idx) => (
                    <div key={idx} className="col-span-1 row-span-1 h-full cursor-pointer overflow-hidden group" onClick={() => setShowGallery(true)}>
                      <img src={img?.url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  ))
                ) : (
                  room.gallery.slice(1, 2).map((img, idx) => (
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
            {/* Left Content Column */}
            <div className="w-full lg:w-[65%]">
              <div className="hidden lg:block pb-6 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Premium suite hosted by Guava</h2>
                <p className="text-gray-600">{room.guests} guests · {room.bedrooms} bedrooms · {room.beds} beds · {room.baths} baths</p>
              </div>
              
              <div className="py-8 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 mb-4">About this space</h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-line">{room.longDescription}</p>
              </div>
              
              {room.spaces && room.spaces.length > 0 && (
                <div className="py-8 border-b border-gray-200 overflow-hidden">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Where you'll sleep</h2>
                  <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                    {room.spaces.map((space, idx) => (
                      <div key={idx} className="min-w-[160px] md:min-w-[200px] border border-gray-200 rounded-2xl p-5 hover:border-gray-400 transition-colors">
                        <div className="mb-4 text-gray-700">{space.category.toLowerCase().includes('bath') ? <Bath size={32} /> : <BedDouble size={32} />}</div>
                        <h3 className="font-bold text-gray-900">{space.category}</h3>
                        <p className="text-sm text-gray-500 mt-1">{space.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {room.amenities && room.amenities.length > 0 && (
                <div className="py-8 border-b border-gray-200">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">What this place offers</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
                    {room.amenities.map((amenity, idx) => (
                      <div key={idx} className="flex items-center gap-4 text-gray-800 font-medium">
                        {getAmenityIcon(amenity)}<span>{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Booking Column (Desktop) */}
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
            <span className="font-bold text-gray-900 text-[15px]">KSh {room.price.toLocaleString()}</span>
            <span className="text-xs text-gray-500 font-medium mt-0.5">
              {checkIn && checkOut ? <span className="underline">For {nights} night{nights > 1 && 's'}</span> : <span className="underline">Add dates for prices</span>}
            </span>
          </div>
          <button onClick={() => setIsMobileFormOpen(true)} className="bg-[#FFB700] active:scale-95 text-black px-6 py-3 rounded-xl font-bold text-sm transition-transform shadow-sm">
            Reserve
          </button>
        </div>
      </div>

      {/* Mobile Full-Screen Booking Form Modal */}
      <AnimatePresence>
        {isMobileFormOpen && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: "spring", damping: 25, stiffness: 200 }} className="fixed inset-0 z-[200] bg-white overflow-y-auto">
            <div className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-gray-100 p-4 flex items-center z-10">
              <button onClick={() => setIsMobileFormOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X size={24} /></button>
              <h2 className="font-bold text-lg flex-1 text-center pr-8">Complete Reservation</h2>
            </div>
            <div className="p-6 pb-24" ref={calendarRef}>
              {renderBookingForm()}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default RoomDetailsPage;