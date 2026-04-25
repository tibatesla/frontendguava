import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMaximize, faSearch, faExclamationTriangle, faList, faGrip } from '@fortawesome/free-solid-svg-icons';
import { ChevronLeft as LucideLeft, ChevronRight as LucideRight, MapPin, Star, Users, BedDouble, Maximize, } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

interface Room {
  id: string;
  category: string;
  title: string;
  price: number;
  sqft: number;
  guests: number;
  roomType: 'Deluxe' | 'Double'; 
  images: string[];
  description: string;
  amenities: string[];
}

const RoomsSkeleton = ({ layoutMode }: { layoutMode: 'grid' | 'list' }) => (
  <div className={layoutMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "flex flex-col gap-6"}>
    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
      <div key={i} className={`bg-white rounded-[20px] overflow-hidden border border-gray-200 animate-pulse flex flex-col ${layoutMode === 'list' ? 'md:flex-row' : ''}`}>
        <div className="md:hidden w-full h-[400px] bg-gray-200 flex flex-col justify-end p-5 pb-20">
           <div className="h-6 bg-white/40 rounded w-3/4 mb-3"></div>
           <div className="h-4 bg-white/40 rounded w-1/2 mb-4"></div>
        </div>
        <div className={`hidden md:block ${layoutMode === 'list' ? 'md:w-[30%] md:h-auto min-h-[200px]' : 'h-56 w-full'} bg-gray-200`}></div>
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
);

const RoomCarousel = ({ images }: { images: string[] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goToSlide = (e: React.MouseEvent, index: number) => {
    e.preventDefault(); e.stopPropagation();
    setCurrentIndex(index);
  };

  return (
    <div className="relative w-full h-full group">
      <AnimatePresence initial={false}>
        <motion.img
          key={currentIndex}
          src={images[currentIndex]}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 w-full h-full object-cover"
        />
      </AnimatePresence>

      {images.length > 1 && (
        <>
          <button onClick={prevSlide} className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/80 hover:bg-white text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 shadow-sm"><LucideLeft size={16} /></button>
          <button onClick={nextSlide} className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/80 hover:bg-white text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 shadow-sm"><LucideRight size={16} /></button>
          <div className="absolute bottom-10 md:bottom-10 left-0 right-0 flex justify-center gap-1.5 z-10">
            {images.map((_, idx) => (
              <button key={idx} onClick={(e) => goToSlide(e, idx)} className={`w-1.5 h-1.5 rounded-full transition-all ${currentIndex === idx ? 'bg-white w-3' : 'bg-white/50 hover:bg-white/80'}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const RoomsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const searchParams = location.state?.searchParams;
  const hasActiveSearch = !!searchParams;
  const maxGuestsNeeded = searchParams && searchParams.rooms && searchParams.rooms.length > 0 
    ? Math.max(...searchParams.rooms.map((r: any) => r.adults + r.children)) 
    : 0;

  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const [typeFilter, setTypeFilter] = useState<'All' | 'Deluxe' | 'Double'>('All');
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid');

  // Advanced Custom Search Bar State
  const [inlineCheckIn, setInlineCheckIn] = useState<Date | null>(null);
  const [inlineCheckOut, setInlineCheckOut] = useState<Date | null>(null);
  const [inlineGuests, setInlineGuests] = useState<number>(1);
  const [viewDate, setViewDate] = useState(new Date());
  
  const [activeSearchMenu, setActiveSearchMenu] = useState<'dates' | 'guests' | null>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setActiveSearchMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sync inline state with URL params
  useEffect(() => {
    if (searchParams?.checkIn) setInlineCheckIn(new Date(searchParams.checkIn));
    if (searchParams?.checkOut) setInlineCheckOut(new Date(searchParams.checkOut));
    if (maxGuestsNeeded > 0) setInlineGuests(maxGuestsNeeded);
  }, [searchParams, maxGuestsNeeded]);

  const handleInlineSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearchMenu(null);
    navigate('/rooms', {
      state: {
        searchParams: {
          checkIn: inlineCheckIn ? inlineCheckIn.toISOString() : null,
          checkOut: inlineCheckOut ? inlineCheckOut.toISOString() : null,
          rooms: [{ id: Date.now(), adults: inlineGuests, children: 0 }]
        }
      }
    });
  };

  // Date Logic Functions
  const toDateString = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDateClick = (date: Date) => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (date < today) return;

    if (!inlineCheckIn || (inlineCheckIn && inlineCheckOut)) {
      setInlineCheckIn(date);
      setInlineCheckOut(null);
    } else if (date < inlineCheckIn) {
      setInlineCheckIn(date);
    } else {
      setInlineCheckOut(date);
      setActiveSearchMenu('guests'); 
    }
  };

  const nextMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  const prevMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  const formatDate = (date: Date | null) => date ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : null;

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
      
      const isCheckIn = inlineCheckIn && toDateString(inlineCheckIn) === toDateString(currentDate);
      const isCheckOut = inlineCheckOut && toDateString(inlineCheckOut) === toDateString(currentDate);
      const isBetween = inlineCheckIn && inlineCheckOut && currentDate > inlineCheckIn && currentDate < inlineCheckOut;

      let bgClass = "bg-transparent";
      let textClass = isPast ? "text-gray-300 cursor-not-allowed line-through" : "text-gray-900 cursor-pointer hover:border-black";

      if (isCheckIn || isCheckOut) { 
        bgClass = "bg-black"; 
        textClass = "text-white font-bold border-black"; 
      } 
      else if (isBetween) { 
        bgClass = "bg-[#FFB700]/20"; 
        textClass = "text-black"; 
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

  useEffect(() => {
    const fetchRooms = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        let fetchUrl = `${BACKEND_URL}/api/rooms`;
        const response = await fetch(fetchUrl, {
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': '69420'
          }
        });
        if (!response.ok) throw new Error('Failed to fetch rooms from server.');
        
        const responseData = await response.json();
        const roomsArray = responseData.data?.rooms || responseData.data || responseData || [];

        const mappedRooms: Room[] = roomsArray.map((room: any) => {
          const roomTitle = room.name || 'Luxury Suite';
          const isDouble = roomTitle.toLowerCase().includes('double');
          const assignedRoomType = isDouble ? 'Double' : 'Deluxe';

          return {
            id: String(room.id || room._id || "unknown"),
            category: room.category || room.type || 'Standard',
            title: roomTitle,
            price: parseFloat(room.pricePerNightKsh) || 0,
            sqft: room.sqft || 800,
            guests: room.capacity?.adults ? (room.capacity.adults + (room.capacity.children || 0)) : (room.maxGuests || 2),
            roomType: assignedRoomType, 
            images: room.images && room.images.length > 0
              ? room.images.map((img: string) => {
                  if (img.startsWith('http')) return img;
                  const cleanPath = img.startsWith('/') ? img.substring(1) : img;
                  return `${BACKEND_URL}/${cleanPath}`;
                })
              : ["https://placehold.co/1200x800/eeeeee/a3a3a3?text=Suite"],
            description: room.description || "A beautiful sanctuary tailored for your ultimate comfort.",
            amenities: room.amenities || ['High-speed Wi-Fi', 'Smart TV', 'Air Conditioning']
          };
        });

        let finalRooms = mappedRooms;

        if (hasActiveSearch && maxGuestsNeeded > 0) {
          finalRooms = finalRooms.filter(room => room.guests >= maxGuestsNeeded);
        }

        if (hasActiveSearch && searchParams.checkIn && searchParams.checkOut) {
          const sStart = new Date(String(searchParams.checkIn).replace(' ', 'T').replace(/\//g, '-'));
          const sEnd = new Date(String(searchParams.checkOut).replace(' ', 'T').replace(/\//g, '-'));
          sStart.setUTCHours(12, 0, 0, 0);
          sEnd.setUTCHours(12, 0, 0, 0);
          
          const searchedDates: string[] = [];
          
          let searchDateIter = new Date(sStart);
          while (searchDateIter <= sEnd) {
              const year = searchDateIter.getUTCFullYear();
              const month = String(searchDateIter.getUTCMonth() + 1).padStart(2, '0');
              const day = String(searchDateIter.getUTCDate()).padStart(2, '0');
              searchedDates.push(`${year}-${month}-${day}`);
              searchDateIter.setUTCDate(searchDateIter.getUTCDate() + 1);
          }

          const availabilityChecks = await Promise.all(
            finalRooms.map(async (room) => {
              try {
                const datesRes = await fetch(`${BACKEND_URL}/api/bookings/dates/${room.id}`, {
                  headers: { 'ngrok-skip-browser-warning': '69420' }
                });
                if (!datesRes.ok) return { room, isAvailable: true };
                
                const datesData = await datesRes.json();
                let allBlockedDates: string[] = [];
                const payload = datesData.data || datesData || {};
                const bookings = payload.bookings || [];
                const manualBlocks = payload.manualBlocks || [];

                bookings.forEach((booking: any) => {
                  if (!booking.check_in_date || !booking.check_out_date) return;
                  const start = new Date(String(booking.check_in_date).replace(' ', 'T').replace(/\//g, '-'));
                  const end = new Date(String(booking.check_out_date).replace(' ', 'T').replace(/\//g, '-'));
                  if (isNaN(start.getTime()) || isNaN(end.getTime())) return;

                  start.setUTCHours(12, 0, 0, 0);
                  end.setUTCHours(12, 0, 0, 0);

                  let bookingDateIter = new Date(start);
                  while (bookingDateIter <= end) {
                    const year = bookingDateIter.getUTCFullYear();
                    const month = String(bookingDateIter.getUTCMonth() + 1).padStart(2, '0');
                    const day = String(bookingDateIter.getUTCDate()).padStart(2, '0');
                    allBlockedDates.push(`${year}-${month}-${day}`);
                    bookingDateIter.setUTCDate(bookingDateIter.getUTCDate() + 1);
                  }
                });

                manualBlocks.forEach((block: any) => {
                   if (block.blocked_date) {
                     const d = new Date(String(block.blocked_date).replace(' ', 'T').replace(/\//g, '-'));
                     if (!isNaN(d.getTime())) {
                       const year = d.getUTCFullYear();
                       const month = String(d.getUTCMonth() + 1).padStart(2, '0');
                       const day = String(d.getUTCDate()).padStart(2, '0');
                       allBlockedDates.push(`${year}-${month}-${day}`);
                     }
                   }
                });

                const hasConflict = searchedDates.some(date => allBlockedDates.includes(date));
                return { room, isAvailable: !hasConflict };
                
              } catch (err) {
                return { room, isAvailable: true };
              }
            })
          );
          
          finalRooms = availabilityChecks.filter(check => check.isAvailable).map(check => check.room);
        }

        setRooms(finalRooms);
      } catch (err: any) {
        console.error("Backend fetch failed:", err);
        setError("We are currently updating our room availability. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRooms();
    window.scrollTo(0, 0);
  }, [hasActiveSearch, maxGuestsNeeded, searchParams]);
  
  const clearSearch = () => {
    setInlineCheckIn(null);
    setInlineCheckOut(null);
    setInlineGuests(1);
    navigate('/rooms', { replace: true, state: {} });
  };

  const filteredRooms = typeFilter === 'All' ? rooms : rooms.filter(r => r.roomType === typeFilter);

  const generateLinkState = () => {
    if (!hasActiveSearch) return null;
    return {
      checkIn: searchParams.checkIn,
      checkOut: searchParams.checkOut,
      guests: maxGuestsNeeded.toString()
    };
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-24 px-6 md:px-12 lg:px-16 relative">
      <Helmet>
        <title>Luxury Accommodations | Guava Resort Butere</title>
        <meta name="description" content="Explore our premium luxury suites and accommodations in Butere, Kakamega County. Find the perfect room for your stay at Guava Resort." />
      </Helmet>
      
      {/* 1. HEADER SECTION */}
      <div className="max-w-[1600px] mx-auto mb-8 flex flex-col md:flex-row justify-between items-end gap-8">
        <div className="flex-1 w-full md:w-auto">
          {hasActiveSearch ? (
            <>
              <span className="text-[10px] font-bold tracking-[0.4em] text-[#FFB700] uppercase mb-3 block">Search Results</span>
              <h1 className="text-4xl md:text-5xl font-light text-gray-900 leading-tight mb-4">Available <span className="font-bold italic">Suites</span></h1>
              <button onClick={clearSearch} className="text-sm font-bold underline text-gray-500 hover:text-black transition-colors">
                Clear Search Parameters
              </button>
            </>
          ) : (
             <>
              <span className="text-[10px] font-bold tracking-[0.4em] text-[#FFB700] uppercase mb-2 block">Accommodations</span>
              <h1 className="text-4xl md:text-5xl font-light text-gray-900 leading-tight">Our <span className="font-bold italic">Rooms</span></h1>
             </>
          )}
        </div>
      </div>

       {/* 2. CUSTOM INLINE SEARCH BAR (Perfectly Centered 3-Column Pill) */}
      {/* ADDED 'hidden md:block' to remove from mobile UI since MobileSearch pill handles it */}
      <div className="hidden md:block max-w-[1000px] mx-auto mb-10 relative z-40" ref={searchContainerRef}>
        <form onSubmit={handleInlineSearch} className="w-full bg-white md:rounded-full rounded-3xl shadow-lg hover:shadow-xl transition-shadow border border-gray-200 flex flex-col md:flex-row items-stretch md:items-center p-2 md:p-1.5 relative">
          
          {/* Section 1: Check In */}
          <div className="flex-1 relative h-full">
            <button 
              type="button" 
              onClick={() => setActiveSearchMenu(activeSearchMenu === 'dates' ? null : 'dates')}
              className={`w-full h-full flex flex-col items-start px-6 md:px-8 py-3 md:py-3.5 md:rounded-full rounded-2xl transition-colors ${activeSearchMenu === 'dates' ? 'bg-gray-100 shadow-inner' : 'hover:bg-gray-50'}`}
            >
              <span className="text-[11px] font-bold uppercase tracking-widest text-gray-900 mb-1">Check In</span>
              <span className={`text-sm md:text-base font-medium ${inlineCheckIn ? 'text-gray-900' : 'text-gray-400'}`}>
                {inlineCheckIn ? formatDate(inlineCheckIn) : 'Add date'}
              </span>
            </button>
          </div>

          <div className="hidden md:block w-[1px] h-10 bg-gray-200 shrink-0"></div>

          {/* Section 2: Check Out */}
          <div className="flex-1 relative h-full border-t md:border-t-0 border-gray-100">
            <button 
              type="button" 
              onClick={() => setActiveSearchMenu(activeSearchMenu === 'dates' ? null : 'dates')}
              className={`w-full h-full flex flex-col items-start px-6 md:px-8 py-3 md:py-3.5 md:rounded-full rounded-2xl transition-colors ${activeSearchMenu === 'dates' ? 'bg-gray-100 shadow-inner' : 'hover:bg-gray-50'}`}
            >
              <span className="text-[11px] font-bold uppercase tracking-widest text-gray-900 mb-1">Check Out</span>
              <span className={`text-sm md:text-base font-medium ${inlineCheckOut ? 'text-gray-900' : 'text-gray-400'}`}>
                {inlineCheckOut ? formatDate(inlineCheckOut) : 'Add date'}
              </span>
            </button>
          </div>

          <div className="hidden md:block w-[1px] h-10 bg-gray-200 shrink-0"></div>

          {/* Section 3: Guests & Button */}
          <div className="flex-[1.2] relative flex flex-col md:flex-row items-stretch md:items-center justify-between border-t md:border-t-0 border-gray-100 h-full">
            <button 
              type="button" 
              onClick={() => setActiveSearchMenu(activeSearchMenu === 'guests' ? null : 'guests')}
              className={`flex-1 h-full flex flex-col items-start px-6 md:px-8 py-3 md:py-3.5 md:rounded-full rounded-2xl transition-colors ${activeSearchMenu === 'guests' ? 'bg-gray-100 shadow-inner' : 'hover:bg-gray-50'}`}
            >
              <span className="text-[11px] font-bold uppercase tracking-widest text-gray-900 mb-1">Guests</span>
              <span className="text-sm md:text-base font-medium text-gray-900">
                {inlineGuests} Guest{inlineGuests > 1 ? 's' : ''}
              </span>
            </button>

            <div className="p-2 shrink-0 md:pr-1 z-10">
              <button 
                type="submit"
                className="w-full md:w-auto bg-black hover:bg-[#FFB700] hover:text-black text-white h-12 md:h-14 px-8 md:rounded-full rounded-xl text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 shadow-md"
              >
                <FontAwesomeIcon icon={faSearch} />
                <span className="hidden lg:inline">Search</span>
              </button>
            </div>
          </div>

          {/* DATES DROPDOWN */}
          <AnimatePresence>
            {activeSearchMenu === 'dates' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} 
                className="absolute top-[calc(100%+12px)] left-0 w-full md:w-auto md:min-w-[700px] bg-white rounded-[32px] p-6 md:p-8 shadow-2xl border border-gray-100 cursor-default overflow-hidden z-50"
              >
                <div className="flex justify-between items-center mb-4 absolute w-full left-0 px-8 top-8">
                  <button type="button" onClick={prevMonth} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 z-10"><LucideLeft size={20} className="text-gray-900"/></button>
                  <button type="button" onClick={nextMonth} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 z-10"><LucideRight size={20} className="text-gray-900"/></button>
                </div>
                <div className="flex flex-col md:flex-row gap-8 justify-between relative pt-8 md:pt-2 max-h-[60vh] overflow-y-auto md:max-h-none md:overflow-visible custom-scrollbar">
                  {renderMonth(viewDate.getFullYear(), viewDate.getMonth())}
                  {renderMonth(viewDate.getFullYear(), viewDate.getMonth() + 1)}
                </div>
                <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-100">
                  <span className="text-xs text-gray-500 font-medium">Select your arrival and departure dates</span>
                  <button type="button" onClick={() => { setInlineCheckIn(null); setInlineCheckOut(null); }} className="text-sm font-bold underline text-gray-600 hover:text-black">
                    Clear
                  </button>
                </div>
              </motion.div>
            )}

            {/* GUESTS DROPDOWN */}
            {activeSearchMenu === 'guests' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} 
                className="absolute top-[calc(100%+12px)] right-0 w-full md:w-[350px] bg-white rounded-[32px] p-8 shadow-2xl border border-gray-100 cursor-default z-50"
              >
                <div className="flex items-center justify-between py-4">
                  <div>
                    <h4 className="text-gray-900 font-bold text-lg">Total Guests</h4>
                    <p className="text-xs text-gray-500">Per room</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <button type="button" onClick={() => setInlineGuests(Math.max(1, inlineGuests - 1))} disabled={inlineGuests <= 1} className="w-10 h-10 rounded-full border border-gray-300 text-gray-600 flex items-center justify-center hover:border-gray-900 hover:text-black disabled:opacity-30 transition-colors">
                      -
                    </button>
                    <span className="text-gray-900 w-4 text-center font-bold text-lg">{inlineGuests}</span>
                    <button type="button" onClick={() => setInlineGuests(inlineGuests + 1)} className="w-10 h-10 rounded-full border border-gray-300 text-gray-600 flex items-center justify-center hover:border-gray-900 hover:text-black transition-colors">
                      +
                    </button>
                  </div>
                </div>
                <div className="mt-6 pt-6 border-t border-gray-200 flex justify-end">
                  <button type="button" onClick={() => setActiveSearchMenu(null)} className="bg-black text-white px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors">
                    Done
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>

      {/* 3. FILTERS AND LAYOUT TOGGLES */}
      <div className="max-w-[1600px] mx-auto mb-8 flex flex-col md:flex-row items-end md:items-center justify-end gap-4 w-full relative z-10">
        {!isLoading && !error && rooms.length > 0 && (
          <div className="flex bg-white p-1 rounded-lg border border-gray-200 w-full sm:w-auto overflow-x-auto shadow-sm">
            {['All', 'Deluxe', 'Double'].map((type) => (
              <button 
                key={type} 
                onClick={() => setTypeFilter(type as any)} 
                className={`px-6 py-2 rounded-md text-[11px] font-bold uppercase tracking-wider transition-all whitespace-nowrap flex-1 sm:flex-none ${typeFilter === type ? 'bg-gray-100 text-black shadow-sm' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}
              >
                {type}
              </button>
            ))}
          </div>
        )}

        <div className="hidden lg:flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-1 shadow-sm">
          <button onClick={() => setLayoutMode('grid')} className={`w-9 h-9 rounded-md flex items-center justify-center transition-all ${layoutMode === 'grid' ? 'bg-gray-100 text-black shadow-sm' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}>
            <FontAwesomeIcon icon={faGrip} />
          </button>
          <button onClick={() => setLayoutMode('list')} className={`w-9 h-9 rounded-md flex items-center justify-center transition-all ${layoutMode === 'list' ? 'bg-gray-100 text-black shadow-sm' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}>
            <FontAwesomeIcon icon={faList} />
          </button>
        </div>
      </div>

      {/* 4. ROOMS GRID / LOADING / ERROR STATES */}
      <div className="max-w-[1600px] mx-auto relative z-10">
        {isLoading ? (
          <RoomsSkeleton layoutMode={layoutMode} />
        ) : error ? (
          <div className="max-w-3xl mx-auto text-center py-20 bg-white rounded-3xl border border-gray-200 shadow-sm">
            <FontAwesomeIcon icon={faExclamationTriangle} className="text-4xl text-yellow-500 mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Unavailable</h3>
            <p className="text-gray-500">{error}</p>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-gray-200 text-center px-6 shadow-sm">
              <FontAwesomeIcon icon={faSearch} className="text-4xl text-gray-300 mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No Rooms Match Your Preference</h3>
              <p className="text-gray-500 mb-8 max-w-md">Try adjusting your filters or guest count to see more availability.</p>
              <button onClick={() => { clearSearch(); setTypeFilter('All'); }} className="bg-black text-white px-8 py-3 rounded-md text-xs font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors">
                Reset Filters
              </button>
          </div>
        ) : (
          <div className={layoutMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "flex flex-col gap-6"}>
            <AnimatePresence mode='popLayout'>
              {filteredRooms.map((room) => (
                <motion.div 
                  layout 
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} 
                  key={room.id} 
                  className={`bg-white rounded-[20px] overflow-hidden border border-gray-200 flex flex-col shadow-sm hover:shadow-md transition-all ${layoutMode === 'list' ? 'md:flex-row' : ''}`}
                >
                  
                  {/* MOBILE VIEW */}
                  <div className="md:hidden relative w-full h-[400px] flex flex-col group">
                    <div className="absolute inset-0">
                      <RoomCarousel images={room.images} />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none z-10" />
                    <div className="absolute top-4 left-4 z-20">
                       <span className="bg-black/70 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">
                         {room.category}
                       </span>
                    </div>
                    <div className="absolute bottom-14 left-0 right-0 px-5 pb-4 z-20 text-white">
                      <div className="flex justify-between items-end mb-3">
                        <div className="flex-1 pr-2">
                          <h3 className="text-2xl font-bold leading-tight drop-shadow-md mb-1 truncate">{room.title}</h3>
                          <p className="text-xs text-gray-200 flex items-center gap-1.5 font-medium">
                             <MapPin size={12} className="text-[#FFB700]"/> Butere, Kakamega
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                           <div className="flex items-center gap-1 justify-end text-[#FFB700] mb-1">
                             <Star size={12} className="fill-current" /> <span className="text-white text-sm font-bold">5.0</span>
                           </div>
                        </div>
                      </div>
                      <div className="flex justify-between items-end">
                        <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-200">
                           <span className="flex items-center gap-1.5 bg-white/20 px-2.5 py-1.5 rounded-lg backdrop-blur-md border border-white/10"><BedDouble size={12}/> {room.roomType}</span>
                           <span className="flex items-center gap-1.5 bg-white/20 px-2.5 py-1.5 rounded-lg backdrop-blur-md border border-white/10"><Users size={12}/> {room.guests} Pax</span>
                           <span className="flex items-center gap-1.5 bg-white/20 px-2.5 py-1.5 rounded-lg backdrop-blur-md border border-white/10"><Maximize size={12}/> {room.sqft} FT²</span>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-black tracking-tight">KSh {room.price.toLocaleString()}</span>
                          <span className="text-[10px] text-gray-300 block uppercase tracking-wider">/ Night</span>
                        </div>
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-14 bg-white flex border-t border-gray-100 z-20">
                      <Link to={`/rooms/${room.id}`} state={generateLinkState()} className="flex-1 h-full flex justify-center items-center text-sm text-gray-600 font-bold hover:bg-gray-50 border-r border-gray-100 transition-colors">
                        Details
                      </Link>
                      <Link to={`/rooms/${room.id}`} state={generateLinkState()} className="flex-1 h-full flex justify-center items-center text-sm text-black font-black hover:bg-gray-50 transition-colors">
                        View Rates
                      </Link>
                    </div>
                  </div>

                  {/* DESKTOP VIEW */}
                  <div className={`hidden md:block relative flex-shrink-0 ${layoutMode === 'list' ? 'md:w-[35%] md:h-auto min-h-[220px]' : 'h-56 w-full'}`}>
                    <RoomCarousel images={room.images} />
                    <div className="absolute bottom-3 right-3 z-20 bg-white px-3 py-1.5 rounded-md shadow-md text-gray-900 font-bold text-sm flex items-baseline gap-1 border border-gray-100">
                      Ksh {room.price.toLocaleString()} <span className="text-[10px] text-gray-500 font-normal uppercase">/Rate</span>
                    </div>
                    <div className="absolute top-3 left-3 z-20 bg-black/70 backdrop-blur-sm text-white px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest shadow-sm">
                      {room.category}
                    </div>
                  </div>

                  <div className="hidden md:flex p-5 flex-col flex-grow">
                    <h3 className="text-lg font-bold text-gray-900 mb-3 truncate">{room.title}</h3>
                    <div className="inline-flex items-center border border-gray-200 bg-gray-50 rounded text-xs text-gray-600 px-3 py-1 mb-3 w-max font-medium">
                      Max Capacity: {room.guests} Pax
                    </div>
                    <div className="text-[11px] text-gray-400 font-medium mb-4 flex items-center gap-2">
                      <FontAwesomeIcon icon={faMaximize} /> {room.sqft} FT²
                      <span>•</span>
                      {room.roomType}
                    </div>
                    {layoutMode === 'list' && (
                      <p className="text-gray-500 text-sm mb-4 line-clamp-2">{room.description}</p>
                    )}
                    <div className="flex border-t border-gray-100 mt-auto pt-4">
                      <Link to={`/rooms/${room.id}`} state={generateLinkState()} className="flex-1 py-2 flex justify-center items-center gap-2 text-sm text-gray-600 font-medium hover:bg-gray-50 transition-colors border-r border-gray-100 rounded-l-md">
                        Details
                      </Link>
                      <Link to={`/rooms/${room.id}`} state={generateLinkState()} className="flex-1 py-2 flex justify-center items-center gap-2 text-sm text-black font-bold hover:bg-gray-50 transition-colors rounded-r-md">
                        View Rates
                      </Link>
                    </div>
                  </div>
                  
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
      
      {/* Custom styles for the dropdown scrollbar */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #e5e7eb;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default RoomsPage;