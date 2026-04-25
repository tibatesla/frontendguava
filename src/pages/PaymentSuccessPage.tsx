import React, { useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Home, Calendar, ArrowRight, Phone } from 'lucide-react';
import Footer from '../components/Footer';

const PaymentSuccessPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const merchantId = searchParams.get('merchant_id');

  useEffect(() => {
    window.scrollTo(0, 0);
    sessionStorage.removeItem('pending_booking');
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <main className="flex-grow pt-32 md:pt-40 pb-20 px-4 md:px-6">
        <div className="max-w-3xl mx-auto">
          {/* Success Header Card */}
          <div className="text-center mb-12">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="inline-flex items-center justify-center w-20 h-20 bg-green-50 text-green-500 rounded-full mb-6"
            >
              <CheckCircle2 size={48} strokeWidth={2.5} />
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 tracking-tight"
            >
              Payment Successful
            </motion.h1>
            
            {merchantId && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
                className="inline-block bg-gray-100 px-4 py-2 rounded-lg mb-4"
              >
                <p className="text-sm font-bold text-gray-600 uppercase tracking-widest">Booking Reference Number</p>
                <p className="text-xl font-black text-gray-900">{merchantId}</p>
              </motion.div>
            )}
            
            <motion.p 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="text-lg text-gray-600 max-w-xl mx-auto mt-2"
            >
              Thank you for your payment. Your reservation at Guava Butere Resort is successfully secured. We've sent your receipt and check-in details to your email.
            </motion.p>
          </div>

          {/* Next Steps Grid */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12"
          >
            <div className="bg-gray-50 p-8 rounded-[2rem] border border-gray-100 flex flex-col h-full">
              <div className="bg-white w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm mb-6">
                <Calendar className="text-yellow-600" size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Check-in Details</h3>
              <p className="text-gray-600 text-sm mb-6 flex-grow">
                Please have your ID and booking confirmation ready upon arrival at our front desk in Butere.
              </p>
              <Link to="/rooms" className="text-sm font-bold text-gray-900 flex items-center gap-2 hover:gap-3 transition-all">
                Plan another stay <ArrowRight size={16} />
              </Link>
            </div>

            <div className="bg-gray-50 p-8 rounded-[2rem] border border-gray-100 flex flex-col h-full">
              <div className="bg-white w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm mb-6">
                <Phone className="text-yellow-600" size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Need Assistance?</h3>
              <p className="text-gray-600 text-sm mb-6 flex-grow">
                Our concierge team is available 24/7 to assist with transport or special suite arrangements.
              </p>
              <div className="space-y-1">
                <p className="text-sm font-bold text-gray-900">+254 794 518 304</p>
                <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">reservations@guavabutere.com</p>
              </div>
            </div>
          </motion.div>

          {/* Primary Actions */}
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button 
              onClick={() => navigate('/')}
              className="w-full sm:w-auto min-w-[200px] flex items-center justify-center gap-3 bg-black text-white py-4 px-10 rounded-2xl font-bold hover:bg-gray-800 transition-all shadow-xl shadow-black/10 active:scale-[0.98]"
            >
              <Home size={20} /> Return Home
            </button>
            <Link 
              to="/experience"
              className="w-full sm:w-auto min-w-[200px] flex items-center justify-center gap-3 bg-white text-gray-900 py-4 px-10 rounded-2xl font-bold border border-gray-200 hover:bg-gray-50 transition-all active:scale-[0.98]"
            >
              Explore the Resort
            </Link>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PaymentSuccessPage;