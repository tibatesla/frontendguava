import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface RoomSelection {
  id: number;
  adults: number;
  children: number;
}

const MobileSearch: React.FC = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  
  // Booking State
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [viewDate, setViewDate] = useState(new Date());
  const [rooms, setRooms] = useState<RoomSelection[]>([{ id: 1, adults: 2, children: 0 }]);

  // Handle scroll detection for the shrinking pill
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  const handleDateClick = (date: Date) => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (date < today) return;
    if (!checkIn || (checkIn && checkOut)) { setCheckIn(date); setCheckOut(null); } 
    else if (date < checkIn) { setCheckIn(date); } 
    else { setCheckOut(date); }
  };

  const nextMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  const prevMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  
  // Custom short date formatter for the thin bar
  const formatShortDate = (date: Date | null) => {
    if (!date) return null;
    return `${date.getDate()} ${date.toLocaleString('default', { month: 'short' })}`;
  };

  const addRoom = () => { if (rooms.length < 4) setRooms([...rooms, { id: Date.now(), adults: 1, children: 0 }]); };
  const removeRoom = (id: number) => { if (rooms.length > 1) setRooms(rooms.filter(r => r.id !== id)); };
  
  const updateGuestCount = (roomId: number, type: 'adults' | 'children', delta: number) => {
    setRooms(rooms.map(room => {
      if (room.id === roomId) {
        const minVal = type === 'adults' ? 1 : 0;
        return { ...room, [type]: Math.max(minVal, room[type] + delta) };
      }
      return room;
    }));
  };

  const handleSearchSubmit = () => {
    setIsOpen(false);
    navigate('/rooms', { 
      state: { searchParams: { checkIn: checkIn?.toISOString(), checkOut: checkOut?.toISOString(), rooms } } 
    });
  };

  const totalGuests = rooms.reduce((acc, r) => acc + r.adults + r.children, 0);

  const renderMonth = (year: number, month: number) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const days = [];
    
    for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} className="p-1 sm:p-2"></div>);
    for (let i = 1; i <= daysInMonth; i++) {
      const currentDate = new Date(year, month, i);
      const isPast = currentDate < today;
      const isCheckIn = checkIn?.getTime() === currentDate.getTime();
      const isCheckOut = checkOut?.getTime() === currentDate.getTime();
      const isBetween = checkIn && checkOut && currentDate > checkIn && currentDate < checkOut;

      let bgClass = "bg-transparent";
      let textClass = isPast ? "text-gray-300 line-through" : "text-gray-900 font-medium";
      if (isCheckIn || isCheckOut) { bgClass = "bg-black"; textClass = "text-white font-bold"; } 
      else if (isBetween) { bgClass = "bg-[#FFB700]/20"; textClass = "text-black"; } // Updated to yellow highlight

      days.push(
        <button key={i} disabled={isPast} onClick={() => handleDateClick(currentDate)} className={`w-10 h-10 flex items-center justify-center rounded-full text-sm transition-all ${bgClass} ${textClass}`}>
          {i}
        </button>
      );
    }

    return (
      <div className="w-full max-w-[320px] mx-auto">
        <h4 className="text-center font-bold text-gray-900 mb-4">{new Date(year, month, 1).toLocaleString('default', { month: 'long', year: 'numeric' })}</h4>
        <div className="grid grid-cols-7 gap-1 text-center mb-2">{['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <div key={d} className="text-xs text-gray-500 font-bold">{d}</div>)}</div>
        <div className="grid grid-cols-7 gap-y-1 gap-x-1 justify-items-center">{days}</div>
      </div>
    );
  };

  return (
    <div className="lg:hidden block">
      
      {/* THE GLASSMORPHISM SEARCH PILL */}
      <div className="fixed top-4 left-4 right-4 z-[100]">
        <motion.button 
          onClick={() => setIsOpen(true)}
          animate={{
            scale: isScrolled ? 0.95 : 1,
            y: isScrolled ? -4 : 0,
          }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className={`w-full flex items-center justify-between rounded-full transition-all active:scale-95 shadow-[0_8px_32px_rgba(0,0,0,0.12)] bg-white/40 backdrop-blur-xl border border-white/60 ${
            isScrolled ? 'py-1 pl-6 pr-1.5' : 'py-1.5 pl-8 pr-2'
          }`}
        >
          {/* Horizontal 2-Column Layout (Where removed, When/Who expanded) */}
          <div className="flex items-center divide-x divide-gray-900/10 w-full pr-4">
             
             {/* WHEN COLUMN */}
             <div className="flex flex-col items-start pr-4 flex-1">
                <span className={`font-black text-gray-900 tracking-wide drop-shadow-sm transition-all ${isScrolled ? 'text-[9px]' : 'text-[11px]'}`}>
                  When
                </span>
                <span className={`text-gray-800 font-semibold truncate transition-all ${isScrolled ? 'text-[8px]' : 'text-[10px]'}`}>
                  {checkIn && checkOut ? `${formatShortDate(checkIn)} - ${formatShortDate(checkOut)}` : 'Add dates'}
                </span>
             </div>
             
             {/* WHO COLUMN */}
             <div className="flex flex-col items-start pl-4 flex-1">
                <span className={`font-black text-gray-900 tracking-wide drop-shadow-sm transition-all ${isScrolled ? 'text-[9px]' : 'text-[11px]'}`}>
                  Who
                </span>
                <span className={`text-gray-800 font-semibold truncate transition-all ${isScrolled ? 'text-[8px]' : 'text-[10px]'}`}>
                  {(checkIn || totalGuests > 2) ? `${totalGuests} guests` : 'Add guests'}
                </span>
             </div>

          </div>

          {/* Orange Search Button */}
          <div className={`flex items-center justify-center rounded-full bg-[#FFB700] text-black flex-shrink-0 transition-all shadow-md ${
            isScrolled ? 'w-8 h-8' : 'w-10 h-10'
          }`}>
            <Search size={isScrolled ? 14 : 16} strokeWidth={3} />
          </div>
        </motion.button>
      </div>

      {/* THE FULLSCREEN MODAL */}
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="fixed inset-0 z-[300] bg-gray-50 overflow-y-auto pb-32">
            
            <div className="sticky top-0 bg-gray-50 p-4 flex items-center justify-between z-10">
              <button onClick={() => setIsOpen(false)} className="p-2 bg-white rounded-full text-gray-900 shadow-sm border border-gray-100"><X size={20} /></button>
            </div>

            <div className="p-4 space-y-6">
              <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100">
                <h3 className="font-bold text-2xl text-gray-900 mb-6">When's your trip?</h3>
                <div className="flex flex-col items-center gap-8">
                  {renderMonth(viewDate.getFullYear(), viewDate.getMonth())}
                  {renderMonth(viewDate.getFullYear(), viewDate.getMonth() + 1)}
                </div>
                <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-100">
                  <button onClick={prevMonth} className="p-3 bg-gray-50 hover:bg-gray-100 rounded-full"><ChevronLeft size={20}/></button>
                  <button onClick={nextMonth} className="p-3 bg-gray-50 hover:bg-gray-100 rounded-full"><ChevronRight size={20}/></button>
                </div>
              </div>

              <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100">
                <h3 className="font-bold text-2xl text-gray-900 mb-6">Who's coming?</h3>
                {rooms.map((room, index) => (
                  <div key={room.id} className="mb-6 pb-6 border-b border-gray-100 last:border-0 last:mb-0 last:pb-0">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-sm font-black uppercase tracking-widest text-gray-400">Room {index + 1}</h4>
                      {rooms.length > 1 && <button onClick={() => removeRoom(room.id)} className="text-xs text-red-500 font-bold uppercase underline">Remove</button>}
                    </div>
                    
                    <div className="flex justify-between items-center mb-6">
                      <div><h4 className="font-bold text-gray-900">Adults</h4><p className="text-sm text-gray-500">Ages 13+</p></div>
                      <div className="flex items-center gap-4">
                        <button onClick={() => updateGuestCount(room.id, 'adults', -1)} disabled={room.adults <= 1} className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center disabled:opacity-30">-</button>
                        <span className="font-medium w-4 text-center">{room.adults}</span>
                        <button onClick={() => updateGuestCount(room.id, 'adults', 1)} className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center">+</button>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <div><h4 className="font-bold text-gray-900">Children</h4><p className="text-sm text-gray-500">Ages 0-12</p></div>
                      <div className="flex items-center gap-4">
                        <button onClick={() => updateGuestCount(room.id, 'children', -1)} disabled={room.children <= 0} className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center disabled:opacity-30">-</button>
                        <span className="font-medium w-4 text-center">{room.children}</span>
                        <button onClick={() => updateGuestCount(room.id, 'children', 1)} className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center">+</button>
                      </div>
                    </div>
                  </div>
                ))}
                {rooms.length < 4 && (
                  <button onClick={addRoom} className="w-full py-4 mt-2 bg-gray-50 hover:bg-gray-100 rounded-2xl text-sm font-bold transition-colors">
                    + Add Another Room
                  </button>
                )}
              </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 px-6 flex justify-between items-center z-10 pb-8">
              <button onClick={() => { setCheckIn(null); setCheckOut(null); setRooms([{id: Date.now(), adults: 1, children: 0}]); }} className="text-sm font-bold underline text-gray-900">
                Clear all
              </button>
              {/* FIXED BUTTON COLOR HERE */}
              <button onClick={handleSearchSubmit} className="bg-black hover:bg-gray-800 text-white px-8 py-3.5 rounded-lg text-lg font-bold shadow-md flex items-center gap-2 transition-colors">
                <Search size={18} strokeWidth={3} /> Search
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MobileSearch;