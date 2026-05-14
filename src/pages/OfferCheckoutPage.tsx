import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Tag, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

const OfferCheckoutPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract the data passed from the OffersAndEvents component
  const state = location.state as any;
  const offerData = state?.offerDetails;
  const eventTitle = state?.eventTitle;
  const eventDate = state?.eventDate;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Custom Toast State for replacing alert()
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  // If accessed directly without an offer, redirect
  if (!offerData) return <Navigate to="/rooms" replace />;

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000); // Auto dismiss after 5 seconds
  };

  const handleClaimOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setToast(null); // Clear any previous errors

    // ==========================================
    // NEW: ISOLATED TICKET LOGIC ONLY
    // ==========================================
    if (offerData.target_room_id === 'TICKET') {
      // Strict camelCase payload per backend instructions
      const ticketPayload = {
        eventId: offerData.event_id,
        guestName: fullName.trim(),
        guestEmail: email.trim(),
        guestPhone: phone.trim(),
        amountPaid: offerData.discounted_price_ksh
      };

      try {
        const response = await fetch(`${BACKEND_URL}/api/events/book`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(ticketPayload),
        });

        const result = await response.json();
        
        if (!response.ok) {
           throw new Error(result.message || "Failed to process ticket booking. Please try again.");
        }
        
        if (result?.data?.paymentGatewayUrl) {
           window.location.href = result.data.paymentGatewayUrl;
        } else {
           showToast(`Success! Your ticket number is ${result?.data?.ticketNumber || result?.ticket_number || 'confirmed'}. Redirecting...`, 'success');
           setTimeout(() => navigate('/'), 2500);
        }
      } catch (error: any) {
        console.error("Checkout Error:", error);
        showToast(error.message || "A secure connection could not be established. Please check your internet.", "error");
      } finally {
        setIsSubmitting(false);
      }
      return; // Exit function early so room logic never runs for tickets!
    }

    // ==========================================
    // YOUR ORIGINAL ROOM LOGIC (100% UNTOUCHED)
    // ==========================================
    const nameParts = fullName.trim().split(' ');
    const firstName = nameParts[0] || 'Guest';
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

    const bookingPayload = {
      eventId: offerData.event_id,              
      roomId: offerData.target_room_id,         
      isSpecialOffer: true,                     
      totalAmountKsh: offerData.discounted_price_ksh, 
      guestDetails: {
        firstName,
        lastName,
        email: email.trim(),
        phone: phone.trim(),
        specialRequests: `Booking via Special Offer: ${offerData.offer_title}`
      },
      bookingDetails: {
        checkInDate: eventDate.split('T')[0],   
        checkOutDate: new Date(new Date(eventDate).getTime() + 86400000).toISOString().split('T')[0], 
        numberOfAdults: 2, 
        numberOfChildren: 0
      }
    };

    try {
      const response = await fetch(`${BACKEND_URL}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingPayload),
      });

      const result = await response.json();
      
      if (!response.ok) {
         throw new Error(result.message || "Failed to process offer booking. Please try again.");
      }
      
      if (result?.data?.paymentGatewayUrl) {
         window.location.href = result.data.paymentGatewayUrl;
      } else {
         showToast("Reservation secured! Please pay at the front desk. Redirecting...", "success");
         setTimeout(() => navigate('/'), 2500);
      }
    } catch (error: any) {
      console.error("Checkout Error:", error);
      showToast(error.message || "A secure connection could not be established. Please check your internet.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-24 relative overflow-hidden">
      <Helmet>
        <title>Special Offer Checkout | Guava Resort</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* ========================================== */}
      {/* BEAUTIFUL CUSTOM TOAST NOTIFICATION        */}
      {/* ========================================== */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className={`fixed top-24 left-1/2 z-[200] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl text-sm md:text-base font-bold whitespace-nowrap ${
              toast.type === 'error' 
                ? 'bg-red-50 text-red-600 border border-red-100' 
                : 'bg-green-50 text-green-600 border border-green-100'
            }`}
          >
            {toast.type === 'error' ? <AlertCircle size={22} className="shrink-0" /> : <CheckCircle2 size={22} className="shrink-0" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-[1000px] mx-auto px-6 md:px-12">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors">
            <ArrowLeft size={20} className="text-gray-900" />
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Secure Your Offer</h1>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Form Side */}
          <div className="w-full md:w-3/5">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Guest Details</h2>
              <form onSubmit={handleClaimOffer} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">Full Name</label>
                  <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-black transition-colors" placeholder="John Doe" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">Email Address</label>
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-black transition-colors" placeholder="john@example.com" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">Phone Number</label>
                    <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-black transition-colors" placeholder="0712345678" />
                  </div>
                </div>
                
                <button type="submit" disabled={isSubmitting} className={`w-full mt-6 bg-[#FFB700] text-black font-bold py-4 rounded-xl transition-all shadow-md active:scale-95 text-lg ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-yellow-500'}`}>
                  {isSubmitting ? 'Processing...' : `Confirm & Pay Ksh ${offerData.discounted_price_ksh.toLocaleString()}`}
                </button>
              </form>
            </div>
            
            <div className="flex gap-4 p-6 bg-green-50 border border-green-100 rounded-2xl">
                <ShieldCheck size={24} className="text-green-600 shrink-0" />
                <div>
                  <p className="font-bold text-green-900">Guaranteed {offerData.target_room_id === 'TICKET' ? 'Ticket' : 'Reservation'}</p>
                  <p className="text-green-800 text-sm mt-1">By completing this form, your special rate is locked in for the dates of the event.</p>
                </div>
              </div>
          </div>

          {/* Summary Side */}
          <div className="w-full md:w-2/5">
            <div className="bg-gray-900 text-white p-8 rounded-3xl shadow-xl sticky top-32">
              <div className="flex items-center gap-2 text-[#FFB700] mb-4">
                <Tag size={16} />
                <span className="text-xs font-bold uppercase tracking-widest">Special Event Rate</span>
              </div>
              
              <h3 className="text-2xl font-bold mb-1">{offerData.offer_title}</h3>
              <p className="text-gray-400 text-sm mb-8">Valid for: {eventTitle}</p>
              
              <div className="space-y-4 border-t border-gray-700 py-6">
                <div className="flex justify-between text-gray-300">
                  <span>{offerData.target_room_id === 'TICKET' ? 'Event Date' : 'Arrival Date'}</span>
                  <span className="font-medium text-white">
                    {new Date(eventDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                {offerData.target_room_id !== 'TICKET' && (
                  <div className="flex justify-between text-gray-300">
                    <span>Room Selection</span>
                    <span className="font-medium text-white">Assigned at check-in</span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-end border-t border-gray-700 pt-6">
                <span className="font-bold text-gray-400">Total (KES)</span>
                <span className="font-black text-3xl text-[#FFB700]">
                  KSh {offerData.discounted_price_ksh.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default OfferCheckoutPage;