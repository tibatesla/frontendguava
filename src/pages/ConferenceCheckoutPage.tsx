import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation, useNavigate, Navigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, ShieldCheck, AlertTriangle, Users, Calendar } from 'lucide-react';
import { trackLead } from '../utils/analytics';
import { Helmet } from 'react-helmet-async';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

interface ConferenceCheckoutState {
  bookingType: 'conference';
  item: { _id?: string; title: string; price: number; gallery?: { url: string }[] };
  checkIn: string; 
  checkOut?: string; 
  guests: number;
  fullName: string;
  email: string;
  phone: string;
}

// --- SEO, AEO & GEO DYNAMIC STRUCTURED DATA SCHEMA ---
// Implements ReserveAction and Reservation schema to provide clear transaction context to Answer Engines
const generateCheckoutSchema = (item: any, totalAmount: number, eventDate: string) => {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ReserveAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://www.guavaresortbutere.com/conference-checkout",
      "actionPlatform": [
        "http://schema.org/DesktopWebPlatform",
        "http://schema.org/MobileWebPlatform"
      ]
    },
    "result": {
      "@type": "Reservation",
      "reservationFor": {
        "@type": "Event",
        "name": item.title || "Corporate Event",
        "startDate": eventDate,
        "location": {
          "@type": "Hotel",
          "name": "Guava Resort Butere",
          "address": {
            "@type": "PostalAddress",
            "addressLocality": "Butere",
            "addressRegion": "Kakamega County",
            "addressCountry": "KE"
          }
        }
      },
      "totalPrice": totalAmount,
      "priceCurrency": "KES"
    }
  });
};

const ConferenceCheckoutPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Standard generator that works on both HTTP (mobile testing) and HTTPS
  const generateKey = () => Date.now().toString(36) + Math.random().toString(36).substring(2);
  const idempotencyKey = useRef<string>(generateKey());

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);

  // Persistence to prevent white screen on mobile browser refresh
  const [persistedState] = useState<ConferenceCheckoutState | null>(() => {
    if (location.state && location.state.item) {
      sessionStorage.setItem('pending_conference', JSON.stringify(location.state));
      return location.state as ConferenceCheckoutState;
    }
    const saved = sessionStorage.getItem('pending_conference');
    if (saved) {
      try { return JSON.parse(saved) as ConferenceCheckoutState; } 
      catch (e) { return null; }
    }
    return null;
  });

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if (persistedState?.item) {
      trackLead('start_booking', { 
        packageId: persistedState.item._id, 
        packageTitle: persistedState.item.title,
        status: 'conference_checkout_reached' 
      });
    }
  }, [persistedState]);

  // Comprehensive data sanitization and validation
  const { sanitizedData, validationError } = useMemo(() => {
    if (!persistedState || !persistedState.item) return { sanitizedData: null, validationError: null };

    try {
      const eventDateObj = new Date(persistedState.checkIn);
      const checkOutDateObj = persistedState.checkOut ? new Date(persistedState.checkOut) : eventDateObj;
      
      if (isNaN(eventDateObj.getTime()) || isNaN(checkOutDateObj.getTime())) {
        throw new Error("Invalid event dates provided.");
      }

      const guests = Math.max(1, Number(persistedState.guests));
      const pricePerPerson = Number(persistedState.item.price);
      
      // PRICING LOGIC: Conference packages are Price x Attendees
      const totalAmount = pricePerPerson * guests;

      if (isNaN(totalAmount) || totalAmount <= 0) {
        throw new Error("Invalid pricing calculation.");
      }

      return {
        sanitizedData: {
          formattedEventDate: eventDateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }),
          backendEventDate: eventDateObj.toISOString().split('T')[0],
          backendCheckOutDate: checkOutDateObj.toISOString().split('T')[0],
          pricePerPerson,
          totalAmount,
          guests
        },
        validationError: null
      };
    } catch (err: any) {
      return { sanitizedData: null, validationError: err.message };
    }
  }, [persistedState]);

  if (!persistedState || !persistedState.item) {
    return <Navigate to="/corporate" replace />;
  }

  if (validationError || !sanitizedData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-4">
          <AlertTriangle size={48} className="mx-auto text-red-500" />
          <h2 className="text-xl font-bold">Booking Data Error</h2>
          <p className="text-gray-500">We couldn't verify your package details.</p>
          <button onClick={() => navigate('/corporate')} className="text-yellow-600 font-bold underline">Return to Packages</button>
        </div>
      </div>
    );
  }

  const { formattedEventDate, backendEventDate, backendCheckOutDate, pricePerPerson, totalAmount, guests } = sanitizedData;

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToTerms || isSubmitting) return;
    
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      let paymentUrl = null;

      if (createdBookingId) {
        // RETRY FLOW: Prevent duplicate bookings if payment failed previously
        const response = await fetch(`${BACKEND_URL}/api/conferences/book/retry`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Idempotency-Key': idempotencyKey.current 
          },
          body: JSON.stringify({ bookingId: createdBookingId }),
        });

        const responseData = await response.json();
        if (!response.ok) throw new Error(responseData.message || 'Failed to retry payment.');
        
        paymentUrl = responseData?.data?.paymentGatewayUrl || responseData?.paymentGatewayUrl;
      } else {
        // NEW BOOKING FLOW
        const nameParts = persistedState.fullName.trim().split(' ');
        const firstName = nameParts[0] || 'Guest';
        const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

        const bookingPayload = {
          conferenceId: persistedState.item._id,
          guestDetails: { firstName, lastName, email: persistedState.email.trim(), phone: persistedState.phone.trim(), specialRequests: "None" },
          bookingDetails: { checkInDate: backendEventDate, checkOutDate: backendCheckOutDate, numberOfPeople: guests }
        };

        const response = await fetch(`${BACKEND_URL}/api/conferences/book`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Idempotency-Key': idempotencyKey.current 
          },
          body: JSON.stringify(bookingPayload),
        });

        const responseData = await response.json();
        
        // Save booking ID if created, preventing duplicates on payment gateway failure
        if (responseData?.data?.bookingId || responseData?.bookingId) {
          setCreatedBookingId(responseData?.data?.bookingId || responseData?.bookingId);
        }

        if (!response.ok) throw new Error(responseData.message || 'Failed to secure your event booking.');

        paymentUrl = responseData?.data?.paymentGatewayUrl || responseData?.paymentGatewayUrl;
      }

      if (paymentUrl) {
        sessionStorage.removeItem('pending_conference');
        window.location.href = paymentUrl; 
      } else {
        throw new Error("Invalid payment gateway response.");
      }
    } catch (error: any) {
      setErrorMsg(error.message || "A secure connection could not be established.");
      setIsSubmitting(false);
      idempotencyKey.current = generateKey(); 
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      
      {/* ════════ DYNAMIC SEO, AEO & OPEN GRAPH META TAGS ════════ */}
      <Helmet>
        <title>Secure Event Checkout | Guava Resort Butere</title>
        <meta name="description" content="Secure your corporate event or conference package at Guava Resort Butere. Finalize guest count and secure payment." />
        
        {/* We keep noindex for checkout pages to prevent search engines from indexing empty state carts, 
            but we still provide the schema below for Answer Engines evaluating the transaction entity. */}
        <meta name="robots" content="noindex, nofollow" />
        
        {/* Geo-tagging for local SEO context */}
        <meta name="geo.region" content="KE" />
        <meta name="geo.placename" content="Butere, Kakamega County" />
        
        {/* Inject dynamic JSON-LD containing the ReserveAction and Pricing data */}
        <script type="application/ld+json">
          {generateCheckoutSchema(persistedState.item, totalAmount, backendEventDate)}
        </script>
      </Helmet>
      
      <main className="pt-32 px-4 md:px-16 lg:px-40 max-w-[1400px] mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors">
            <ArrowLeft size={20} className="text-gray-900" />
          </button>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Confirm Event Details</h1>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
          {/* Left Column: Client Info & Policies */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full lg:w-[60%] space-y-8">
            <section className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Organizer Details</h2>
                <button onClick={() => navigate(-1)} className="text-sm font-bold underline text-gray-600 hover:text-black">Edit</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
                <div><p className="text-xs text-gray-500 font-bold uppercase mb-1">Name</p><p className="font-medium text-gray-900">{persistedState.fullName}</p></div>
                <div><p className="text-xs text-gray-500 font-bold uppercase mb-1">Email</p><p className="font-medium text-gray-900">{persistedState.email}</p></div>
                <div><p className="text-xs text-gray-500 font-bold uppercase mb-1">Phone Number</p><p className="font-medium text-gray-900">{persistedState.phone}</p></div>
                <div><p className="text-xs text-gray-500 font-bold uppercase mb-1">Attendees</p><p className="font-medium text-gray-900">{guests} Pax</p></div>
              </div>
            </section>

            <section className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Event Policies</h2>
              <div className="flex gap-4">
                <div className="mt-1 shrink-0"><ShieldCheck size={28} className="text-[#FFB700]" /></div>
                <div>
                  <p className="font-bold text-gray-900">Event Cancellation & Adjustments</p>
                  <p className="text-gray-600 text-sm mt-1 leading-relaxed">
                    Guest count adjustments can be made up to 48 hours prior to the event. Cancellations within 7 days of the event may incur a partial retention fee to cover preparatory costs.
                  </p>
                </div>
              </div>
            </section>
          </motion.div>

          {/* Right Column: Order Summary & Payment */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="w-full lg:w-[40%]">
            <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-gray-100 sticky top-32">
              
              <div className="flex gap-4 pb-6 border-b border-gray-100">
                <img src={persistedState.item.gallery?.[0]?.url || 'https://placehold.co/400x300'} alt="Package" className="w-28 h-24 object-cover rounded-xl bg-gray-100" />
                <div className="flex flex-col justify-center">
                  <p className="text-[10px] text-[#FFB700] font-bold uppercase tracking-wider mb-1">Corporate Package</p>
                  <h3 className="font-bold text-gray-900 leading-tight">{persistedState.item.title}</h3>
                </div>
              </div>

              <div className="py-6 border-b border-gray-100 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-gray-600">
                    <Calendar size={18} />
                    <span className="text-sm font-medium">Event Date</span>
                  </div>
                  <span className="font-bold text-gray-900">{formattedEventDate}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-gray-600">
                    <Users size={18} />
                    <span className="text-sm font-medium">Total Attendees</span>
                  </div>
                  <span className="font-bold text-gray-900">{guests} Pax</span>
                </div>
              </div>

              <div className="py-6 border-b border-gray-100 space-y-4">
                <h3 className="font-bold text-gray-900 mb-2 text-sm uppercase tracking-widest">Pricing</h3>
                <div className="flex justify-between text-gray-600 text-sm">
                  <span>KSh {pricePerPerson.toLocaleString()} × {guests} Guests</span>
                  <span>KSh {totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-600 text-sm">
                  <span>Service & Setup fees</span>
                  <span className="text-green-600 font-bold">Included</span>
                </div>
              </div>

              <div className="py-6 flex justify-between items-end mb-6">
                <span className="font-bold text-gray-900 text-lg">Total (KES)</span>
                <span className="font-black text-3xl text-gray-900">KSh {totalAmount.toLocaleString()}</span>
              </div>

              {errorMsg && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl flex items-start gap-3">
                  <AlertTriangle size={18} className="shrink-0 mt-0.5" /><span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handlePayment}>
                <label className="flex items-start gap-3 mb-8 cursor-pointer group">
                  <div className="relative flex items-center mt-1 shrink-0">
                    <input type="checkbox" required checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} className="peer appearance-none w-5 h-5 border-2 border-gray-300 rounded cursor-pointer checked:bg-black transition-colors" />
                    <CheckCircle2 size={14} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" />
                  </div>
                  <span className="text-[13px] text-gray-600 leading-snug">
                    I agree to the <Link to="/terms-of-service" target="_blank" className="font-bold text-gray-900 underline hover:text-[#FFB700]">Corporate House Rules</Link> and <Link to="/terms-of-service" target="_blank" className="font-bold text-gray-900 underline hover:text-[#FFB700]">Cancellation Policy</Link>.
                  </span>
                </label>
                
                <button type="submit" disabled={!agreedToTerms || isSubmitting} className={`w-full py-5 rounded-2xl font-black text-lg transition-all shadow-lg flex justify-center items-center gap-3 ${agreedToTerms && !isSubmitting ? 'bg-[#FFB700] text-black hover:bg-yellow-500 active:scale-95' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                  {isSubmitting ? (
                    <><div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>Processing...</>
                  ) : (
                    `Pay KSh ${totalAmount.toLocaleString()}`
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default ConferenceCheckoutPage;