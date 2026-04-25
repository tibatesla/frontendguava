import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Home } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const PaymentErrorPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar />
      
      <main className="flex-grow flex items-center justify-center pt-32 px-4 pb-24">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-gray-100 text-center animate-in zoom-in-95 duration-300">
          
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle size={40} />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Verification Error</h1>
          <p className="text-gray-500 mb-8 leading-relaxed">
            Oops, something went wrong verifying your payment. Please check your email for a receipt or contact support.
          </p>

          <button
            onClick={() => navigate('/')}
            className="w-full flex items-center justify-center gap-2 bg-black text-white hover:bg-gray-800 font-bold py-4 px-6 rounded-xl transition-all shadow-md active:scale-95"
          >
            <Home size={20} /> Return Home
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PaymentErrorPage;