import React from 'react';
import { useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';

const WhatsAppButton: React.FC = () => {
  const location = useLocation();
  
  // Check if we are on the room details page (e.g., /rooms/123)
 // Check if we are on pages that have a sticky bottom booking bar
  const isRoomDetailsPage = location.pathname.startsWith('/rooms/') && location.pathname !== '/rooms';
  const isConferenceDetailsPage = (location.pathname.startsWith('/corporate/') || location.pathname.startsWith('/conferences/')) && location.pathname !== '/corporate' && location.pathname !== '/conferences';
  
  const hasBottomBar = isRoomDetailsPage || isConferenceDetailsPage;

  // Format the number by removing spaces/pluses for the wa.me link
  const phoneNumber = "254794518304"; 
  const message = "Hello Guava Resort! I would like to make an inquiry.";
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  // Push it up to 180px on detail pages to avoid the booking bar, otherwise keep it at 85px
  const mobileBottomClass = hasBottomBar ? 'bottom-[180px]' : 'bottom-[85px]';

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      // lg:bottom-8 ensures it always stays in the standard bottom corner on desktops
      className={`fixed z-[150] right-4 lg:right-8 ${mobileBottomClass} lg:bottom-8 flex items-center justify-center w-14 h-14 bg-[#25D366] text-white rounded-full shadow-[0_4px_14px_rgba(37,211,102,0.4)] hover:bg-[#20bd5a] hover:scale-110 transition-transform duration-300`}
      aria-label="Chat with us on WhatsApp"
    >
      <FontAwesomeIcon icon={faWhatsapp} className="text-3xl" />
    </a>
  );
};

export default WhatsAppButton;