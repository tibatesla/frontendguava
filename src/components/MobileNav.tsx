import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, Compass, CalendarDays, MessageSquare, Menu, X, 
  Utensils, Briefcase, Info, LayoutGrid 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MobileNav: React.FC = () => {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // --- ADDED: Scroll Lock for Production UX ---
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);
  
  // Main visible icons on the bottom bar
  const navItems = [
    { label: 'Home', path: '/', icon: <Home size={20} /> },
    { label: 'Experience', path: '/experience', icon: <Compass size={20} /> },
    { label: 'Book', path: '/rooms', icon: <CalendarDays size={22} />, isSpecial: true }, 
    { label: 'Contact', path: '/contact', icon: <MessageSquare size={20} /> },
  ];

  // Hidden items inside the pop-up menu
  const extraLinks = [
    { label: 'Dining & Bar', path: '/dining', icon: <Utensils size={20} /> },
    { label: 'Corporate Events', path: '/corporate', icon: <Briefcase size={20} /> },
    { label: 'Resort Gallery', path: '/gallery', icon: <LayoutGrid size={20} /> },
    { label: 'About Us', path: '/about', icon: <Info size={20} /> },
  ];

  return (
    <>
      {/* FULLSCREEN MENU OVERLAY */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: '100%' }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[90] bg-white/80 backdrop-blur-xl flex flex-col justify-end pb-[100px] px-6"
            // --- ADDED: Accessibility Modal Roles ---
            role="dialog"
            aria-modal="true"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-gray-900">Explore Guava</h2>
              <button 
                onClick={() => setIsMenuOpen(false)} 
                className="p-2 bg-gray-100 hover:bg-gray-200 transition-colors rounded-full text-gray-900"
                aria-label="Close menu"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="flex flex-col gap-4">
              {extraLinks.map((link) => (
                <Link 
                  key={link.label} 
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 font-bold text-gray-800 active:scale-95 transition-transform"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-[#FFB700]">
                    {link.icon}
                  </div>
                  <span className="text-[15px]">{link.label}</span>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BOTTOM NAVIGATION BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[100]">
        <div 
          className="absolute bottom-0 w-full bg-[#1a2332]/90 backdrop-blur-lg border-t border-white/10 shadow-[0_-8px_30px_rgba(0,0,0,0.4)]"
          style={{ height: 'calc(60px + env(safe-area-inset-bottom))' }}
        ></div>

        <div 
          className="relative flex justify-around items-center h-[60px] w-full"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;

            if (item.isSpecial) {
              return (
                <Link 
                  key={item.label} 
                  to={item.path} 
                  onClick={() => setIsMenuOpen(false)} 
                  className="relative -top-5 flex flex-col items-center group z-10 outline-none"
                  aria-label="Book a room"
                >
                  <div className="absolute top-2 w-[40px] h-[40px] bg-[#FFB700]/30 rounded-full blur-xl group-hover:bg-[#FFB700]/50 transition-all"></div>
                  <div className="relative w-[56px] h-[56px] bg-[#FFB700] text-black rounded-full flex items-center justify-center shadow-lg border-[4px] border-[#1a2332] transition-transform active:scale-95">
                    {item.icon}
                  </div>
                  <span className="mt-0.5 text-[10px] font-bold text-gray-300 tracking-wide">{item.label}</span>
                </Link>
              );
            }

            return (
              <Link 
                key={item.label} 
                to={item.path} 
                onClick={() => setIsMenuOpen(false)}
                className={`flex flex-col items-center gap-1 transition-all w-16 z-10 outline-none ${isActive ? 'text-[#FFB700]' : 'text-gray-400 hover:text-gray-200'}`}
              >
                {item.icon}
                <span className={`text-[9px] tracking-wide ${isActive ? 'font-bold' : 'font-medium'}`}>{item.label}</span>
              </Link>
            );
          })}

          {/* MENU BUTTON */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)} 
            className={`flex flex-col items-center gap-1 transition-all w-16 z-10 outline-none ${isMenuOpen ? 'text-[#FFB700]' : 'text-gray-400 hover:text-gray-200'}`}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            // --- ADDED: Accessibility Expanded State ---
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            <span className={`text-[9px] tracking-wide ${isMenuOpen ? 'font-bold' : 'font-medium'}`}>Menu</span>
          </button>

        </div>
      </div>
    </>
  );
};

export default MobileNav;