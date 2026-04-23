import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebookF, faInstagram, faLinkedinIn, faTiktok } from '@fortawesome/free-brands-svg-icons';
import { 
  faHome, faBed, faGlassCheers, faImages, faEnvelope, 
  faUtensils, faBriefcase, faInfoCircle, faQuestionCircle, faCalendarCheck
} from '@fortawesome/free-solid-svg-icons';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [logoError, setLogoError] = useState(false);
  const IMAGEKIT_URL = import.meta.env.VITE_IMAGEKIT_URL || '';

  return (
    <footer className="relative bg-[#0a0a0a] text-white pt-24 pb-12 px-6 md:px-16 lg:px-24 overflow-hidden border-t border-white/5">
      
      {/* 1. THE PATTERN OVERLAY (Nostalgic Grid/Dots) */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: `radial-gradient(#ffffff 1px, transparent 1px)`, backgroundSize: '30px 30px' }}>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* TOP SECTION */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-24">
          
          {/* Brand Identity */}
          <div className="flex flex-col gap-6">
            <Link to="/" className="block group w-fit">
              <img 
                src={logoError ? "/images/brand/guava-logo.webp" : `${IMAGEKIT_URL}/images/brand/guava-logo.webp?tr=w-300,q-100`}
                alt="Guava Resort Logo" 
                loading="lazy"
                onError={() => setLogoError(true)}
                className="h-32 md:h-40 object-contain transition-all duration-500 group-hover:opacity-80 rounded" 
              />
            </Link>
            
            <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
              A seamless blend of modern luxury and rich local heritage in the heart of Kakamega County.
            </p>

            {/* Social Icons */}
            <div className="flex gap-4">
              {[
                { icon: faFacebookF, link: 'https://www.facebook.com/profile.php?id=100076972090635&mibextid=rS40aB7S9Ucbxw6v', label: 'Facebook' },
                { icon: faInstagram, link: 'https://www.instagram.com/guavaresortbutere?igsh=NzR6eTRwbW1vYWxp', label: 'Instagram' },
                { icon: faTiktok, link: 'https://www.tiktok.com/@guavaresort?_r=1&_t=ZS-95HpuPxtOYW', label: 'TikTok' },
                { icon: faLinkedinIn, link: 'https://www.linkedin.com/company/guava-resort-butere/', label: 'LinkedIn' }
              ].map((social, i) => (
                <a 
                  key={i} 
                  href={social.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  aria-label={`Visit our ${social.label} page`}
                  className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-[#FFB700] hover:text-black transition-all duration-500"
                >
                  <FontAwesomeIcon icon={social.icon} className="text-xs" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation with Icons */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.3em] text-[#FFB700] mb-8">Navigation</h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-5 text-sm text-gray-400">
              {[
                { label: 'Home', path: '/', icon: faHome },
                { label: 'About', path: '/about', icon: faInfoCircle },
                { label: 'Rooms', path: '/rooms', icon: faBed },
                { label: 'Dining', path: '/dining', icon: faUtensils },
                { label: 'Experiences', path: '/experience', icon: faGlassCheers },
                { label: 'Corporate', path: '/corporate', icon: faBriefcase },
                { label: 'Gallery', path: '/gallery', icon: faImages },
                { label: 'FAQs', path: '/faq', icon: faQuestionCircle },
                { label: 'Contact', path: '/contact', icon: faEnvelope },
              ].map((item) => (
                <li key={item.label}>
                  <Link to={item.path} className="hover:text-white transition-colors flex items-center gap-2 group">
                    <FontAwesomeIcon icon={item.icon} className="text-[10px] text-yellow-600/50 group-hover:text-[#FFB700] transition-colors w-4" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.3em] text-[#FFB700] mb-8">Contact Us</h4>
            <div className="flex flex-col gap-6 text-sm text-gray-400">
              <div className="flex flex-col">
                <span className="text-white font-medium mb-1">Location</span>
                <span>Butere, Kakamega County</span>
                <span>Near Nabongo Cultural Centre</span>
              </div>
              <div className="flex flex-col">
                <span className="text-white font-medium mb-1">Enquiries</span>
                <a href="tel:+254794518304" className="hover:text-white transition-colors">+254 794 518 304</a>
                <a href="mailto:info@guavaresortbutere.com" className="hover:text-white transition-colors">info@guavaresortbutere.com</a>
              </div>
            </div>
          </div>

          {/* Direct Booking CTA */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.3em] text-[#FFB700] mb-8">Reserve</h4>
            <p className="text-gray-500 text-sm mb-6">
              Experience the perfect blend of modern luxury and serene nature. Secure your suite today.
            </p>
            <Link 
              to="/rooms" 
              className="inline-flex items-center justify-center gap-2 w-full bg-[#FFB700] text-black px-6 py-3.5 rounded-xl font-bold hover:bg-white transition-colors text-sm shadow-md active:scale-95 duration-300"
            >
              <FontAwesomeIcon icon={faCalendarCheck} /> Book Your Stay
            </Link>
          </div>

        </div>

        {/* BOTTOM SECTION */}
        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex gap-8 text-[10px] uppercase tracking-widest text-gray-600 font-bold">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms-of-service" className="hover:text-white transition-colors">Terms</Link>
          </div>
          
          <div className="text-[10px] uppercase tracking-widest text-gray-600 font-bold text-center">
            © {currentYear} Guava Resort Butere.
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;