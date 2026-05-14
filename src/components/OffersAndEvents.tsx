import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronLeft, ArrowRight, X, Calendar, Tag, Ticket } from 'lucide-react';

// --- Interfaces ---
interface Offer {
  id: number;
  event_id: number;
  target_type: string;
  target_room_id: string | null;
  target_food_id: number | null;
  offer_title: string;
  discounted_price_ksh: number;
}

interface EventData {
  id: number;
  title: string;
  description?: string;
  image_url: string; 
  entry_fee_ksh: number;
  start_date: string;
  offers: Offer[];
}

const OffersAndEvents: React.FC = () => {
  const [events, setEvents] = useState<EventData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null);

  const navigate = useNavigate();
  const backendUrl = import.meta.env.VITE_BACKEND_URL || '';

  const getFullImageUrl = (path: string) => {
    if (!path) return '';
    if (path.startsWith('http')) return path; 
    return `${backendUrl}${path.startsWith('/') ? '' : '/'}${path}`;
  };

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch(`${backendUrl}/api/events/active`); 
        const result = await response.json();
        if (result.success) {
          setEvents(result.data);
        }
      } catch (error) {
        console.error("Error fetching event spotlight:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEvents();
  }, [backendUrl]);

  useEffect(() => {
    if (isPaused || events.length <= 1 || selectedEvent) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev === events.length - 1 ? 0 : prev + 1));
    }, 7000);
    return () => clearInterval(timer);
  }, [isPaused, events.length, selectedEvent]);

  useEffect(() => {
    document.body.style.overflow = selectedEvent ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [selectedEvent]);

  const nextSlide = () => setCurrentIndex((prev) => (prev === events.length - 1 ? 0 : prev + 1));
  const prevSlide = () => setCurrentIndex((prev) => (prev === 0 ? events.length - 1 : prev - 1));

  // --- YOUR ORIGINAL ROOM/OFFER ROUTING (UNTOUCHED) ---
  const handleOfferClick = (event: EventData, offer: Offer) => {
    setSelectedEvent(null);
    const safeType = String(offer.target_type || '').toLowerCase();
    
    if (offer.target_room_id !== null || safeType.includes('room') || safeType.includes('house')) {
      navigate(`/offer-checkout`, {
        state: { eventTitle: event.title, eventDate: event.start_date, offerDetails: offer }
      });
    } else {
      navigate('/dining');
    }
  };

  // --- NEW: GENERAL ADMISSION TICKET ROUTING ---
  const handleBuyTicket = (event: EventData) => {
    setSelectedEvent(null);
    navigate(`/offer-checkout`, {
      state: { 
        eventTitle: event.title, 
        eventDate: event.start_date, 
        offerDetails: {
          event_id: event.id,
          target_room_id: 'TICKET', // This strictly flags it as a ticket so your room code doesn't break
          offer_title: 'General Admission Ticket',
          discounted_price_ksh: event.entry_fee_ksh
        }
      }
    });
  };

  if (isLoading) {
    return (
      <div className="py-24 bg-white flex justify-center items-center">
        <div className="w-12 h-12 border-4 border-gray-100 border-t-[#FFB700] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!events || events.length === 0) return null; 

  const currentEvent = events[currentIndex];
  const isSingleItem = events.length === 1;

  return (
    <section className="py-24 md:py-32 bg-white overflow-hidden relative">
      <AnimatePresence>
        {selectedEvent && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setSelectedEvent(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 30 }} 
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-[2rem] w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col md:flex-row relative"
            >
              <button 
                onClick={() => setSelectedEvent(null)} 
                className="absolute top-4 right-4 md:top-6 md:right-6 w-10 h-10 bg-black/5 hover:bg-black/10 rounded-full flex items-center justify-center text-gray-900 transition-colors z-50"
              >
                <X size={20} />
              </button>

              <div className="w-full md:w-[45%] relative h-64 md:h-full bg-stone-100 flex items-center justify-center p-6 md:p-8">
                <div className="absolute inset-0 blur-2xl opacity-40 scale-110" style={{ backgroundImage: `url(${getFullImageUrl(selectedEvent.image_url)})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                <img 
                  src={getFullImageUrl(selectedEvent.image_url)} 
                  alt={selectedEvent.title} 
                  className="w-full h-full object-contain relative z-10 rounded-xl shadow-2xl" 
                />
              </div>

              <div className="w-full md:w-[55%] p-8 md:p-12 flex flex-col max-h-[90vh] overflow-y-auto custom-scrollbar">
                
                <span className="text-[10px] font-bold tracking-[0.3em] text-[#FFB700] uppercase mb-3 block">
                  Event Details
                </span>
                <h3 className="text-3xl md:text-4xl font-serif text-gray-900 leading-tight mb-6 pr-8">
                  {selectedEvent.title}
                </h3>

              <div className="flex flex-col gap-4 mb-10">
                  {/* Date Badge */}
                  <div className="flex items-center gap-2 bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 text-sm font-bold text-gray-700 w-fit">
                    <Calendar size={18} className="text-[#FFB700]"/> 
                    {new Date(selectedEvent.start_date).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}
                  </div>
                  
                  {/* --- MASSIVE TICKET CTA --- */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-stone-50 p-4 rounded-2xl border-2 border-stone-100 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-stone-100">
                        <Ticket size={24} className="text-gray-900"/> 
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-0.5">General Admission</p>
                        <p className="text-xl font-black text-gray-900">
                          {selectedEvent.entry_fee_ksh === 0 ? 'Free Entry' : `Ksh ${selectedEvent.entry_fee_ksh.toLocaleString()}`}
                        </p>
                      </div>
                    </div>
                    
                    {selectedEvent.entry_fee_ksh > 0 && (
                      <button 
                        onClick={() => handleBuyTicket(selectedEvent)}
                        className="w-full sm:w-auto bg-[#FFB700] hover:bg-yellow-500 text-black px-8 py-4 rounded-xl text-sm font-black uppercase tracking-widest transition-all shadow-md hover:shadow-xl active:scale-95 flex items-center justify-center gap-2"
                      >
                        Buy Ticket <ArrowRight size={18} />
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="prose prose-sm text-gray-600 leading-relaxed mb-10 whitespace-pre-line">
                  {selectedEvent.description || "Join us for an unforgettable experience at Guava Resort. This special event is curated to provide the perfect blend of entertainment, luxury, and cultural richness tailored for our guests."}
                </div>

                {selectedEvent.offers && selectedEvent.offers.length > 0 && (
                  <div className="mt-auto">
                    <div className="flex items-center gap-2 mb-4">
                      <Tag size={16} className="text-[#FFB700]" />
                      <h4 className="text-sm font-bold uppercase tracking-widest text-gray-900">VIP Offers & Packages</h4>
                    </div>
                    
                    <div className="space-y-3">
                      {selectedEvent.offers.map((offer) => (
                        <div key={offer.id} className="group relative w-full flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white p-4 rounded-xl border border-gray-200 hover:border-[#FFB700] shadow-sm hover:shadow-md transition-all duration-300 gap-4 overflow-hidden">
                          <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-gray-50 rounded-full border-r border-gray-200 group-hover:border-[#FFB700] transition-colors hidden sm:block" />
                          
                          <div className="pl-0 sm:pl-4">
                            <p className="text-sm font-bold text-gray-900 mb-1">{offer.offer_title}</p>
                            <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Exclusive Package</p>
                          </div>
                          <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 border-gray-100 pt-3 sm:pt-0">
                            <p className="text-lg font-black text-gray-900">Ksh {offer.discounted_price_ksh.toLocaleString()}</p>
                            <button 
                              onClick={() => handleOfferClick(selectedEvent, offer)} 
                              className="px-5 py-2.5 bg-black hover:bg-[#FFB700] hover:text-black text-white text-xs font-bold uppercase tracking-widest rounded-lg transition-colors shadow-sm active:scale-95"
                            >
                              Claim
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <motion.span initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-[10px] font-bold tracking-[0.4em] text-[#FFB700] uppercase mb-4 block">
              What's Happening
            </motion.span>
            <motion.h2 initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="text-4xl md:text-5xl font-serif text-gray-900 leading-tight">
              Featured <span className="italic font-light">Events</span>
            </motion.h2>
          </div>
          
          {!isSingleItem && (
            <div className="flex items-center gap-3">
              <button onClick={prevSlide} className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-black hover:text-white transition-all hover:border-black"><ChevronLeft size={20}/></button>
              <button onClick={nextSlide} className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-black hover:text-white transition-all hover:border-black"><ChevronRight size={20}/></button>
            </div>
          )}
        </div>

        <div 
          className="relative w-full rounded-[2rem] overflow-hidden bg-[#0a0a0a] min-h-[500px] md:min-h-[600px] shadow-2xl group" 
          onMouseEnter={() => setIsPaused(true)} 
          onMouseLeave={() => setIsPaused(false)}
        >
          <AnimatePresence mode="wait">
            <motion.div 
              key={currentEvent.id} 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              transition={{ duration: 0.6, ease: "easeInOut" }} 
              className="absolute inset-0 w-full h-full flex flex-col md:flex-row"
            >
              <div className="w-full md:w-[45%] flex flex-col justify-center p-8 md:p-16 lg:p-20 relative z-20 h-[50%] md:h-full bg-gradient-to-t md:bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a] to-transparent md:to-[#0a0a0a]">
                
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md text-white text-xs font-bold px-4 py-2 rounded-full uppercase tracking-wider mb-6 w-max border border-white/10"
                >
                  <Calendar size={14} className="text-[#FFB700]"/>
                  {new Date(currentEvent.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </motion.div>
                
                <motion.h3 
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                  className="text-3xl md:text-5xl lg:text-6xl font-serif text-white mb-4 md:mb-6 leading-[1.1]"
                >
                  {currentEvent.title}
                </motion.h3>
                
                <motion.p 
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                  className="text-gray-400 mb-10 text-sm md:text-base line-clamp-2 md:line-clamp-3 leading-relaxed max-w-md"
                >
                  {currentEvent.description || 'Experience the best of Guava Resort during this special limited-time event.'}
                </motion.p>
                
                <motion.button 
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                  onClick={() => setSelectedEvent(currentEvent)} 
                  className="w-fit flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-[#FFB700] hover:text-white transition-colors group/btn"
                >
                  View Event Details
                  <div className="w-10 h-10 rounded-full border border-[#FFB700] group-hover/btn:border-white group-hover/btn:bg-white flex items-center justify-center transition-all duration-300">
                    <ArrowRight size={14} className="text-[#FFB700] group-hover/btn:text-black transition-colors" />
                  </div>
                </motion.button>
              </div>
              
              <div className="w-full md:w-[55%] h-[50%] md:h-full relative flex items-center justify-center p-6 md:p-12 overflow-hidden">
                <div className="absolute inset-0 bg-cover bg-center blur-2xl opacity-40 scale-110 transform" style={{ backgroundImage: `url(${getFullImageUrl(currentEvent.image_url)})` }} />
                
                <motion.img 
                  initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6, delay: 0.2 }}
                  src={getFullImageUrl(currentEvent.image_url)} 
                  alt={currentEvent.title} 
                  className="relative z-10 w-full h-full object-contain rounded-xl shadow-2xl drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]" 
                />
              </div>
            </motion.div>
          </AnimatePresence>

          {!isSingleItem && (
            <div className="absolute bottom-6 left-8 md:left-16 z-30 flex gap-2">
              {events.map((_, idx) => (
                <button 
                  key={idx} 
                  onClick={() => setCurrentIndex(idx)} 
                  className={`h-1.5 rounded-full transition-all duration-500 ${idx === currentIndex ? 'bg-[#FFB700] w-8' : 'bg-white/30 hover:bg-white/60 w-2'}`} 
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #e5e7eb; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #d1d5db; }
      `}</style>
    </section>
  );
};

export default OffersAndEvents;