import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Search, Menu, X, Home, Image as ImageIcon, 
  Mail, CalendarDays, ChevronLeft, ChevronRight, Info, Utensils, Briefcase 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Interfaces ---
interface RoomSelection {
  id: number;
  adults: number;
  children: number;
}

interface NavbarProps {
  isLightPage?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ isLightPage = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // --- Core State ---
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [logoError, setLogoError] = useState(false); // Tracks logo fallback
  
  // --- Search Pill State ---
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [activeSearchMenu, setActiveSearchMenu] = useState<'dates' | 'guests' | null>(null);
  
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [viewDate, setViewDate] = useState(new Date());
  
  const [rooms, setRooms] = useState<RoomSelection[]>([
    { id: 1, adults: 2, children: 0 } 
  ]);

  const menuRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // --- Effects ---
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
        if (isSearchExpanded) {
          setIsSearchExpanded(false);
          setActiveSearchMenu(null);
        }
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isSearchExpanded]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchExpanded(false);
        setActiveSearchMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isScrolled && isSearchExpanded) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isScrolled, isSearchExpanded]);

  // --- Date Logic ---
  const toDateString = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDateClick = (date: Date) => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (date < today) return;

    if (!checkIn || (checkIn && checkOut)) {
      setCheckIn(date);
      setCheckOut(null);
    } else if (date < checkIn) {
      setCheckIn(date);
    } else {
      setCheckOut(date);
      setActiveSearchMenu('guests'); 
    }
  };

  const nextMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  const prevMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  const formatDate = (date: Date | null) => date ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : null;

  // --- Guest Logic ---
  const addRoom = () => {
    if (rooms.length < 4) {
      setRooms([...rooms, { id: Date.now(), adults: 1, children: 0 }]);
    }
  };

  const removeRoom = (idToRemove: number) => {
    if (rooms.length > 1) {
      setRooms(rooms.filter(r => r.id !== idToRemove));
    }
  };

  const updateGuestCount = (roomId: number, type: 'adults' | 'children', delta: number) => {
    setRooms(rooms.map(room => {
      if (room.id === roomId) {
        const newValue = room[type] + delta;
        const minVal = type === 'adults' ? 1 : 0; 
        return { ...room, [type]: Math.max(minVal, newValue) };
      }
      return room;
    }));
  };

  const totalRooms = rooms.length;
  const totalGuests = rooms.reduce((acc, r) => acc + r.adults + r.children, 0);
  const guestDisplay = `${totalRooms} Room${totalRooms !== 1 ? 's' : ''} - ${totalGuests} Guest${totalGuests !== 1 ? 's' : ''}`;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchExpanded(false);
    setActiveSearchMenu(null);
    
    navigate('/rooms', { 
      state: { 
        searchParams: { 
          checkIn: checkIn ? checkIn.toISOString() : null,
          checkOut: checkOut ? checkOut.toISOString() : null,
          rooms: rooms 
        } 
      } 
    });
  };

  // --- Render Helpers ---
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
      
      const isCheckIn = checkIn && toDateString(checkIn) === toDateString(currentDate);
      const isCheckOut = checkOut && toDateString(checkOut) === toDateString(currentDate);
      const isBetween = checkIn && checkOut && currentDate > checkIn && currentDate < checkOut;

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
        <button key={i} type="button" disabled={isPast} onClick={() => handleDateClick(currentDate)} className={`w-10 h-10 flex items-center justify-center rounded-full text-sm border border-transparent transition-all ${bgClass} ${textClass}`}>
          {i}
        </button>
      );
    }

    return (
      <div className="flex-1 min-w-[280px]">
        <h4 className="text-center font-bold text-gray-900 mb-4">{monthName}</h4>
        <div className="grid grid-cols-7 gap-1 text-center mb-2">{['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <div key={d} className="text-xs text-gray-500 font-bold w-10">{d}</div>)}</div>
        <div className="grid grid-cols-7 gap-y-1 gap-x-1 justify-items-center">{days}</div>
      </div>
    );
  };

  const GuestRow = ({ title, subtitle, value, onIncrease, onDecrease, min = 0 }: any) => (
    <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
      <div>
        <h4 className="text-gray-900 font-bold">{title}</h4>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={onDecrease} disabled={value <= min} className="w-8 h-8 rounded-full border border-gray-300 text-gray-600 flex items-center justify-center hover:border-gray-900 hover:text-black disabled:opacity-30 transition-colors">-</button>
        <span className="text-gray-900 w-4 text-center font-medium">{value}</span>
        <button type="button" onClick={onIncrease} className="w-8 h-8 rounded-full border border-gray-300 text-gray-600 flex items-center justify-center hover:border-gray-900 hover:text-black transition-colors">+</button>
      </div>
    </div>
  );

  const navLinks = [
    { label: 'Home', path: '/', icon: <Home size={18} /> },
    { label: 'Accommodation', path: '/rooms', icon: <ImageIcon size={18} /> },
    { label: 'Dining', path: '/dining', icon: <Utensils size={18} /> },
    { label: 'Experiences', path: '/experience', icon: <CalendarDays size={18} /> },
    { label: 'Corporate', path: '/corporate', icon: <Briefcase size={18} /> },
    { label: 'Gallery', path: '/gallery', icon: <ImageIcon size={18} /> },
    { label: 'About', path: '/about', icon: <Info size={18} /> },
    { label: 'Contact', path: '/contact', icon: <Mail size={18} /> },
  ];

  // ==========================================
  // BULLETPROOF DYNAMIC COLOR LOGIC 
  // ==========================================
  const isDarkRoute = 
    location.pathname === '/' || 
    location.pathname.startsWith('/experience') || 
    location.pathname.startsWith('/about') || 
    location.pathname.startsWith('/dining');

  // Everything else (including 404s, payment pages, and legal policies) defaults to a Light Route (Black Text)
  const isLightRoute = !isDarkRoute || isLightPage;

  const showOverlay = isScrolled && isSearchExpanded;
  const isOnDarkBackground = !isLightRoute && !isScrolled && !isSearchExpanded;
  
  const textColorClass = isOnDarkBackground ? 'text-white' : 'text-gray-900';
  
  const menuPillClass = isOnDarkBackground 
    ? 'bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 text-white' 
    : 'bg-white/60 backdrop-blur-md border-gray-300 hover:bg-gray-100 text-gray-900 shadow-sm';

  const navBgClass = showOverlay 
    ? 'bg-white/95 backdrop-blur-xl pb-6 shadow-2xl border-b border-gray-200/50 pt-6' 
    : (isScrolled 
        ? 'bg-white/95 backdrop-blur-xl shadow-sm py-3 border-b border-gray-200/50' 
        : 'bg-transparent py-6');

  return (
    <>
      <AnimatePresence>
        {showOverlay && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-[100] h-screen w-screen backdrop-blur-sm hidden lg:block"
          />
        )}
      </AnimatePresence>

      <nav 
        className={`hidden lg:flex fixed top-0 left-0 w-full z-[110] transition-all duration-300 items-start justify-between px-6 xl:px-12 ${navBgClass}`}
      >
      
      {/* --- 1. LOGO (Left) --- */}
        {/* Increased container width to w-56 to accommodate the larger logo */}
        <div className="w-56 flex-shrink-0 pt-1 z-[120]">
          <Link to="/" className="block w-fit">
            <img 
              src={logoError ? "/images/brand/guava-logo-transparent.png" : "${IMAGEKIT_URL}/images/brand/guava-logo-transparent.png?tr=w-400,q-100"}
              alt="Guava Resort Logo" 
              onError={() => setLogoError(true)}
              // Bumped height from h-12/14 to h-16 (mobile), h-20 (tablet), and h-24 (large screens)
             className="h-14 xl:h-16 object-contain transition-all duration-300"
            />
          </Link>
        </div>
        

        {/* --- 2. CENTER CONTENT (Links OR Expanded Search Pill) --- */}
        <div className="flex-1 flex justify-center z-[120]" ref={searchContainerRef}>
          <AnimatePresence mode="wait">
            {!isSearchExpanded ? (
              <motion.ul 
                key="links"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="hidden xl:flex items-center gap-6 mt-3"
              >
                {navLinks.map((link) => {
                  const isActive = location.pathname === link.path || (link.path !== '/' && location.pathname.startsWith(link.path));
                  return (
                    <li key={link.path}>
                      <Link 
                        to={link.path} 
                        className={`relative text-[10px] xl:text-[11px] font-bold uppercase tracking-[0.15em] transition-colors duration-300 hover:text-[#FFB700] ${textColorClass} ${isActive ? 'text-[#FFB700]' : ''}`}
                      >
                        {link.label}
                        {isActive && (
                          <motion.div 
                            layoutId="activeNavIndicator"
                            className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#FFB700]"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </motion.ul>
            ) : (
              <motion.div 
                key="search"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-[750px] relative mt-2"
              >
                <form onSubmit={handleSearchSubmit} className="bg-white rounded-full flex items-center shadow-lg border border-gray-200 relative w-full overflow-hidden pl-2">
                  <div className="flex-1 relative flex h-full">
                    <button 
                      type="button" onClick={() => setActiveSearchMenu(activeSearchMenu === 'dates' ? null : 'dates')}
                      className={`w-full flex flex-col items-start px-6 py-3 rounded-full transition-colors ${activeSearchMenu === 'dates' ? 'bg-gray-100 shadow-inner' : 'hover:bg-gray-50'}`}
                    >
                      <span className="text-[11px] font-bold uppercase tracking-widest text-gray-900">Check in - Check out</span>
                      <span className={`text-sm ${checkIn || checkOut ? 'text-gray-900 font-medium' : 'text-gray-500'} truncate`}>
                        {checkIn && checkOut ? `${formatDate(checkIn)} to ${formatDate(checkOut)}` : 'Add dates'}
                      </span>
                    </button>
                  </div>
                  <div className="w-[1px] h-8 bg-gray-300 shrink-0"></div>
                  <div className="flex-[1.2] relative flex h-full items-center justify-between">
                    <button 
                      type="button" onClick={() => setActiveSearchMenu(activeSearchMenu === 'guests' ? null : 'guests')}
                      className={`w-full flex flex-col items-start pl-6 pr-32 py-3 rounded-full transition-colors ${activeSearchMenu === 'guests' ? 'bg-gray-100 shadow-inner' : 'hover:bg-gray-50'}`}
                    >
                      <span className="text-[11px] font-bold uppercase tracking-widest text-gray-900">Rooms & Guests</span>
                      <span className="text-sm text-gray-500 truncate">{guestDisplay}</span>
                    </button>
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 z-10">
                      <button type="submit" className="bg-black hover:bg-[#FFB700] hover:text-black text-white rounded-full px-6 py-3 font-bold transition-all shadow-md flex items-center gap-2">
                        <Search size={16} strokeWidth={3} />
                        Search
                      </button>
                    </div>
                  </div>
                </form>

                <AnimatePresence>
                  {/* --- Dates Dropdown --- */}
                  {activeSearchMenu === 'dates' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-full left-0 right-0 mt-4 bg-white rounded-[32px] p-8 shadow-2xl border border-gray-100 cursor-default">
                      <div className="flex justify-between items-center mb-4 absolute w-full left-0 px-8 top-8">
                        <button type="button" onClick={prevMonth} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 z-10"><ChevronLeft size={20} className="text-gray-900"/></button>
                        <button type="button" onClick={nextMonth} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 z-10"><ChevronRight size={20} className="text-gray-900"/></button>
                      </div>
                      <div className="flex gap-8 justify-between relative pt-2">
                        {renderMonth(viewDate.getFullYear(), viewDate.getMonth())}
                        {renderMonth(viewDate.getFullYear(), viewDate.getMonth() + 1)}
                      </div>
                      <div className="flex justify-end mt-4 pt-4 border-t border-gray-100">
                        <button type="button" onClick={() => { setCheckIn(null); setCheckOut(null); }} className="text-sm font-bold underline text-gray-600 hover:text-black">
                          Clear dates
                        </button>
                      </div>
                    </motion.div>
                  )}
                  
                  {/* --- Guests Dropdown --- */}
                  {activeSearchMenu === 'guests' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-full right-0 mt-4 w-[420px] bg-white rounded-[32px] p-8 shadow-2xl border border-gray-100 cursor-default">
                      <div className="max-h-[320px] overflow-y-auto pr-2 custom-scrollbar">
                        {rooms.map((room, index) => (
                          <div key={room.id} className="mb-6 pb-6 border-b border-gray-100 last:border-0 last:mb-0 last:pb-0">
                            <div className="flex justify-between items-center mb-2">
                              <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-900">Room {index + 1}</h4>
                              {rooms.length > 1 && (
                                <button onClick={() => removeRoom(room.id)} className="text-[10px] text-red-500 font-bold uppercase tracking-widest hover:underline">
                                  Remove
                                </button>
                              )}
                            </div>
                            <div className="flex flex-col">
                              <GuestRow title="Adults" subtitle="Ages 13+" value={room.adults} onDecrease={() => updateGuestCount(room.id, 'adults', -1)} onIncrease={() => updateGuestCount(room.id, 'adults', 1)} min={1} />
                              <GuestRow title="Children" subtitle="Ages 0-12" value={room.children} onDecrease={() => updateGuestCount(room.id, 'children', -1)} onIncrease={() => updateGuestCount(room.id, 'children', 1)} min={0} />
                            </div>
                          </div>
                        ))}
                      </div>
                      {rooms.length < 4 && (
                        <button type="button" onClick={addRoom} className="mt-4 flex items-center gap-2 text-sm font-bold text-gray-900 hover:text-yellow-600 transition-colors w-full py-2">
                          <span className="text-xl leading-none">+</span> Add Another Room
                        </button>
                      )}
                      <div className="mt-6 pt-6 border-t border-gray-200 flex justify-between items-center">
                        <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">
                          {totalRooms} Room{totalRooms > 1 ? 's' : ''} | {totalGuests} Guest{totalGuests > 1 ? 's' : ''}
                        </span>
                        <button type="button" onClick={() => setActiveSearchMenu(null)} className="bg-black text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors z-10">
                          Update
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* --- 3. RIGHT SIDE (Mini Pill & Mobile Menu) --- */}
        <div className="w-auto xl:w-48 flex-shrink-0 flex items-center justify-end z-[120] gap-3 mt-1" ref={menuRef}>
          {!isSearchExpanded ? (
            <button 
              onClick={() => {
                setIsSearchExpanded(true);
                setActiveSearchMenu('dates');
              }}
              className={`flex items-center justify-center gap-3 px-4 py-2 rounded-full text-[10px] xl:text-[11px] font-bold uppercase tracking-widest transition-all duration-300 shadow-sm hover:shadow-md border ${
                isOnDarkBackground 
                  ? 'bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20' 
                  : 'bg-white border-gray-200 text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span>Check Availability</span>
              <div className="w-7 h-7 rounded-full bg-[#FFB700] text-black flex items-center justify-center shadow-sm">
                <Search size={12} strokeWidth={3} />
              </div>
            </button>
          ) : (
            <button 
              onClick={() => {
                setIsSearchExpanded(false);
                setActiveSearchMenu(null);
              }}
              className="flex items-center justify-center w-11 h-11 bg-white hover:bg-gray-100 rounded-full transition-all text-gray-900 shadow-md border border-gray-200 mt-1"
            >
              <X size={20} />
            </button>
          )}

          {/* HAMBURGER MENU (Visible only on smaller desktop/tablets where links are hidden) */}
          <button onClick={() => setIsOpen(!isOpen)} className={`hidden lg:flex xl:hidden items-center justify-center w-11 h-11 border rounded-full transition-all duration-300 ${menuPillClass}`}>
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <AnimatePresence>
            {isOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.95 }} transition={{ duration: 0.2 }}
                className="absolute top-[calc(100%+1rem)] right-6 w-64 bg-white rounded-2xl p-4 shadow-2xl border border-gray-100 flex flex-col gap-2 origin-top-right z-50"
              >
                <div className="flex flex-col gap-1 mb-2">
                  {navLinks.map((link) => (
                    <Link key={link.label} to={link.path} onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 rounded-xl hover:bg-gray-50 transition-colors z-10">
                      <span className="text-gray-400">{link.icon}</span>
                      {link.label}
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      {/* Inject custom scrollbar styles locally for the dropdowns */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #e5e7eb; border-radius: 10px; }
      `}</style>
    </>
  );
};

export default Navbar;