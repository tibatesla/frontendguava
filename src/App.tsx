import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

// Global Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MobileNav from './components/MobileNav';
import MobileSearch from './components/MobileSearch';
import WhatsAppButton from './components/WhatsAppButton';

// Lazy loaded pages for performance (Code Splitting)
const HomePage = lazy(() => import('./pages/HomePage'));
const RoomsPage = lazy(() => import('./pages/RoomsPage'));
const RoomDetailsPage = lazy(() => import('./pages/RoomDetailsPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const PaymentSuccessPage = lazy(() => import('./pages/PaymentSuccessPage'));
const PaymentFailedPage = lazy(() => import('./pages/PaymentFailedPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const ExperiencePage = lazy(() => import('./pages/ExperiencePage'));
const DiningPage = lazy(() => import('./pages/DiningPage'));
const CorporatePage = lazy(() => import('./pages/CorporatePage'));
const ConferenceDetailsPage = lazy(() => import('./pages/ConferenceDetailsPage'));
const ProposalPage = lazy(() => import('./pages/ProposalPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const OfferCheckoutPage = lazy(() => import('./pages/OfferCheckoutPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsOfServicePage = lazy(()=> import('./pages/TermsOfServicePage'));
const ConferenceCheckoutPage = lazy(() => import('./pages/ConferenceCheckoutPage'));
const PaymentErrorPage = lazy(() => import('./pages/PaymentErrorPage'));
// Production UX Improvement: Automatically scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    // 'instant' prevents jarring scroll animations on page load
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

// Clean fallback loader for Suspense
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center pt-20 bg-gray-50">
    <div className="w-10 h-10 border-4 border-gray-200 border-t-[#FFB700] rounded-full animate-spin shadow-sm"></div>
  </div>
);

function App() {
  return (
    <HelmetProvider>
      <Router>
        <ScrollToTop />
        {/* Added pb-16 to prevent the bottom MobileNav from hiding content on mobile */}
        <div className="flex flex-col min-h-screen pb-16 lg:pb-0 bg-gray-50">
          
          <Navbar />
          <MobileSearch /> 
          
          <main className="flex-grow">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/rooms" element={<RoomsPage />} />
                <Route path="/rooms/:roomId" element={<RoomDetailsPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/offer-checkout" element={<OfferCheckoutPage />} />
                {/* Add the new paths that match the Payment Gateway callback URLs */}
                <Route path="/payment-success" element={<PaymentSuccessPage />} />
                <Route path="/payment-error" element={<PaymentErrorPage />} />
                <Route path="/payment-failed" element={<PaymentFailedPage />} />
                <Route path="/checkout/success" element={<PaymentSuccessPage />} />
                <Route path="/checkout/failed" element={<PaymentFailedPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/experience" element={<ExperiencePage />} />
                <Route path="/dining" element={<DiningPage />} />
                <Route path="/corporate" element={<CorporatePage />} />
                <Route path="/conference-checkout" element={<ConferenceCheckoutPage />} />
                <Route path="/corporate/:packageId" element={<ConferenceDetailsPage />} />
                <Route path="/proposal" element={<ProposalPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage/>} />
                <Route path="/terms-of-service" element={<TermsOfServicePage/>} />
                
                {/* 404 Catch-All */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </main>
          
          <Footer />
          <MobileNav />
          <WhatsAppButton />          
        </div>
      </Router>
    </HelmetProvider>
  );
}

export default App;