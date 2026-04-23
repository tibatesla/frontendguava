import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AlertTriangle, RefreshCcw, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

const PaymentFailedPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isRetrying, setIsRetrying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Updated to merchant_id per backend developer requirements
  const bookingId = searchParams.get('merchant_id') || searchParams.get('booking_id');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleRetryPayment = async () => {
    if (!bookingId) {
      setErrorMsg("Missing booking reference. Please start a new booking.");
      return;
    }

    setIsRetrying(true);
    setErrorMsg(null);

    try {
      // Endpoint updated to /retry as per backend developer instructions
      const res = await fetch(`${BACKEND_URL}/api/bookings/retry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId })
      });

      const data = await res.json();

      if (res.ok && data?.data?.paymentGatewayUrl) {
        // High-fidelity redirect to PesaPal
        window.location.href = data.data.paymentGatewayUrl;
      } else {
        const message = data.message || "Failed to regenerate payment link. The room may have been released.";
        setErrorMsg(message);
        setIsRetrying(false);
      }
    } catch (error) {
      console.error("Retry Error:", error);
      setErrorMsg("A secure connection could not be established. Please check your internet and try again.");
      setIsRetrying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar />
      
      <main className="flex-grow flex items-center justify-center pt-32 px-4 pb-24">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-gray-100 text-center animate-in zoom-in-95 duration-300">
          
          {/* Status Icon */}
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle size={40} />
          </div>
          
          {/* Content */}
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Incomplete</h1>
          <p className="text-gray-500 mb-6">
            We couldn't process your payment. Don't worry, your details for Booking 
            <span className="font-bold text-gray-800 ml-1">#{bookingId || 'Unknown'}</span> are still saved.
          </p>

          {/* Dynamic Error Feedback */}
          {errorMsg && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl flex items-start gap-3 text-left animate-in slide-in-from-top-2">
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Action Grid */}
          <div className="flex flex-col gap-3">
            <button
              onClick={handleRetryPayment}
              disabled={isRetrying || !bookingId}
              className="w-full flex items-center justify-center gap-2 bg-[#FFB700] hover:bg-yellow-500 text-black font-bold py-4 px-6 rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isRetrying ? (
                <><RefreshCcw className="animate-spin" size={20} /> Securing Link...</>
              ) : (
                <><RefreshCcw size={20} /> Retry Secure Payment</>
              )}
            </button>

            <button
              onClick={() => navigate('/rooms')}
              disabled={isRetrying}
              className="w-full flex items-center justify-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold py-4 px-6 rounded-xl transition-all active:scale-95 disabled:opacity-50"
            >
              <ArrowLeft size={18} /> Cancel & View Rooms
            </button>
          </div>

          {/* Footer Assistance */}
          <p className="text-xs text-gray-400 mt-8 leading-relaxed">
            If issues persist, try a different card or M-Pesa. <br />
            For urgent help, contact our support team.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PaymentFailedPage;